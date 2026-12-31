import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import bcrypt from 'bcryptjs';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import app from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { User } from '../src/models/User.js';
import { Payment } from '../src/models/Payment.js';
import { AuditLog } from '../src/models/SystemModels.js';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-for-interniqo-suite-minimum-32-chars';
process.env.RAZORPAY_KEY_SECRET = 'rzp_test_secret_123456';
process.env.RAZORPAY_WEBHOOK_SECRET = 'rzp_webhook_secret_123456';

let mongodMemory;
let mongodProc;
let tempDbDir;
let studentAgent;
let adminAgent;
let studentId;
let internshipId;
let closedInternshipId;
let taskId;
let submissionId;
let issuedCertId;
let issuedCertNumber;

async function startLocalMongodIfAvailable() {
  const candidates = [
    'C:\\Program Files\\MongoDB\\Server\\8.3\\bin\\mongod.exe',
    'mongod',
  ];
  const binary = candidates.find((p) => (p.includes('\\') ? fs.existsSync(p) : false));
  if (!binary) return null;

  const port = 27099;
  tempDbDir = fs.mkdtempSync(path.join(os.tmpdir(), 'interniqo-test-db-'));
  mongodProc = spawn(binary, ['--dbpath', tempDbDir, '--port', String(port), '--bind_ip', '127.0.0.1'], {
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Local mongod start timed out')), 15000);
    mongodProc.stdout.on('data', (chunk) => {
      if (chunk.toString().includes('Waiting for connections')) {
        clearTimeout(timer);
        resolve();
      }
    });
    mongodProc.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });

  return `mongodb://127.0.0.1:${port}/interniqo_test`;
}

beforeAll(async () => {
  let uri = process.env.TEST_MONGODB_URI;
  if (!uri) {
    uri = await startLocalMongodIfAvailable();
  }
  if (!uri) {
    mongodMemory = await MongoMemoryServer.create();
    uri = mongodMemory.getUri();
  }

  await connectDB(uri);

  const adminHash = await bcrypt.hash('AdminPass@2026', 10);
  await User.create({
    fullName: 'INTERNIQO Admin',
    email: 'admin@interniqo.test',
    passwordHash: adminHash,
    role: 'admin',
    isVerified: true,
  });

  studentAgent = request.agent(app);
  adminAgent = request.agent(app);
}, 30000);

afterAll(async () => {
  await disconnectDB();
  if (mongodProc) {
    mongodProc.kill('SIGTERM');
    await new Promise((r) => setTimeout(r, 400));
  }
  if (tempDbDir && fs.existsSync(tempDbDir)) {
    fs.rmSync(tempDbDir, { recursive: true, force: true });
  }
  if (mongodMemory) await mongodMemory.stop();
});

describe('INTERNIQO Backend — Critical End-to-End API Tests', () => {
  it('1. Health endpoint responds with connected DB status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.database).toBe('connected');
  });

  it('2. Student registration sets HTTP-only cookie and ignores spoofed admin role', async () => {
    const res = await studentAgent.post('/api/auth/register').send({
      fullName: 'Priya Verma',
      email: 'priya@college.test',
      password: 'Password123',
      confirmPassword: 'Password123',
      phone: '9876543210',
      college: 'Tech University',
      branch: 'Computer Science',
      graduationYear: 2027,
      termsAccepted: true,
      role: 'admin',
    });

    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('student');
    expect(res.body.user.passwordHash).toBeUndefined();
    expect(res.headers['set-cookie']?.[0]).toContain('interniqo_token=');
    expect(res.headers['set-cookie']?.[0]).toContain('HttpOnly');
    studentId = res.body.user._id;
  });

  it('3. Rejects invalid login credentials and prevents unauthenticated access', async () => {
    const badLogin = await request(app).post('/api/auth/login').send({
      email: 'priya@college.test',
      password: 'WrongPassword1',
    });
    expect(badLogin.status).toBe(401);

    const noAuth = await request(app).get('/api/auth/me');
    expect(noAuth.status).toBe(401);
  });

  it('4. Student cannot access admin routes (RBAC enforced on backend)', async () => {
    const res = await studentAgent.get('/api/admin/dashboard');
    expect(res.status).toBe(403);
  });

  it('5. Admin logs in and creates open + closed internships & mandatory task', async () => {
    const loginRes = await adminAgent.post('/api/auth/login').send({
      email: 'admin@interniqo.test',
      password: 'AdminPass@2026',
    });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.user.role).toBe('admin');

    const openInt = await adminAgent.post('/api/admin/internships').send({
      title: 'Full Stack Test Track',
      domain: 'Full Stack Development',
      summary: 'Build a real full-stack application with Express and MongoDB.',
      description: 'Complete practical project tasks covering REST APIs, auth, and deployment.',
      duration: '6 Weeks',
      durationWeeks: 6,
      difficulty: 'Intermediate',
      certificateFee: 499,
      eligibility: 'Open to CS/IT students.',
      skills: ['React', 'Node.js', 'MongoDB'],
      enrollmentStatus: 'Open',
      isPublished: true,
    });
    expect(openInt.status).toBe(201);
    internshipId = openInt.body.data._id;

    const closedInt = await adminAgent.post('/api/admin/internships').send({
      title: 'Closed Cohort Track',
      domain: 'Cybersecurity',
      summary: 'Defensive AppSec essentials cohort currently closed.',
      description: 'Enrollment closed for this test cohort verification.',
      duration: '4 Weeks',
      durationWeeks: 4,
      difficulty: 'Beginner',
      certificateFee: 399,
      eligibility: 'Open to students.',
      enrollmentStatus: 'Closed',
      isPublished: true,
    });
    expect(closedInt.status).toBe(201);
    closedInternshipId = closedInt.body.data._id;

    const taskRes = await adminAgent.post('/api/admin/tasks').send({
      internshipId,
      title: 'Build Secure REST API',
      description: 'Create validated Express endpoints backed by MongoDB.',
      order: 1,
      isMandatory: true,
    });
    expect(taskRes.status).toBe(201);
    taskId = taskRes.body.data._id;
  });

  it('6. Public listing returns published internships with task count', async () => {
    const res = await request(app).get('/api/internships?domain=Full+Stack+Development');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
    expect(res.body.data[0].taskCount).toBe(1);
  });

  it('7. Enrollment succeeds once, blocks duplicates, and blocks closed internships', async () => {
    const ok = await studentAgent
      .post(`/api/internships/${internshipId}/apply`)
      .send({ termsAccepted: true });
    expect(ok.status).toBe(201);

    const dup = await studentAgent
      .post(`/api/internships/${internshipId}/apply`)
      .send({ termsAccepted: true });
    expect(dup.status).toBe(409);

    const closed = await studentAgent
      .post(`/api/internships/${closedInternshipId}/apply`)
      .send({ termsAccepted: true });
    expect(closed.status).toBe(400);
  });

  it('8. Rejects invalid project URLs, supports revision loop, and auto-completes on approval', async () => {
    const badUrl = await studentAgent.post('/api/submissions').send({
      internshipId,
      taskId,
      githubUrl: 'not-a-valid-url',
      liveUrl: 'ftp://bad-protocol.test',
      description: 'This submission should fail URL validation.',
    });
    expect(badUrl.status).toBe(400);

    const sub1 = await studentAgent.post('/api/submissions').send({
      internshipId,
      taskId,
      githubUrl: 'https://github.com/example/interniqo-demo',
      liveUrl: 'https://interniqo-demo.vercel.app',
      description: 'First version implementing core CRUD endpoints and validation.',
      technologies: 'Node.js, Express, MongoDB',
    });
    expect(sub1.status).toBe(201);
    expect(sub1.body.data.version).toBe(1);

    const badReview = await adminAgent
      .post(`/api/admin/submissions/${sub1.body.data._id}/review`)
      .send({ decision: 'Revision Required', feedback: '' });
    expect(badReview.status).toBe(400);

    const revRes = await adminAgent
      .post(`/api/admin/submissions/${sub1.body.data._id}/review`)
      .send({
        decision: 'Revision Required',
        feedback: 'Please add Zod validation and error handling tests.',
      });
    expect(revRes.status).toBe(200);

    const sub2 = await studentAgent.post('/api/submissions').send({
      internshipId,
      taskId,
      githubUrl: 'https://github.com/example/interniqo-demo',
      liveUrl: 'https://interniqo-demo.vercel.app',
      description: 'Second version adding Zod validation and complete error tests.',
      technologies: ['Node.js', 'Express', 'MongoDB', 'Zod'],
    });
    expect(sub2.status).toBe(201);
    expect(sub2.body.data.version).toBe(2);
    submissionId = sub2.body.data._id;

    const approveRes = await adminAgent
      .post(`/api/admin/submissions/${submissionId}/review`)
      .send({ decision: 'Approved', feedback: 'Clean implementation!' });
    expect(approveRes.status).toBe(200);
    expect(approveRes.body.data.completion.completed).toBe(true);
  });

  it('9. Blocks certificate issuance without verified payment', async () => {
    const res = await adminAgent
      .post(`/api/admin/certificates/${new mongoose.Types.ObjectId()}/approve`)
      .send({ studentId, internshipId });
    expect(res.status).toBe(400);
    expect(res.body.reasons?.[0]).toMatch(/payment/i);
  });

  it('10. Verifies Razorpay signature, rejects forged signature, and handles idempotent webhook', async () => {
    const orderId = 'order_test_999001';
    const paymentId = 'pay_test_999001';

    await Payment.create({
      studentId,
      internshipId,
      amount: 49900,
      currency: 'INR',
      razorpayOrderId: orderId,
      status: 'Created',
    });

    const badSig = await studentAgent.post('/api/payments/verify').send({
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId,
      razorpaySignature: 'deadbeef'.repeat(8),
    });
    expect(badSig.status).toBe(400);

    const validSig = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    const okVerify = await studentAgent.post('/api/payments/verify').send({
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId,
      razorpaySignature: validSig,
    });
    expect(okVerify.status).toBe(200);
    expect(okVerify.body.data.status).toBe('Paid');

    const webhookPayload = JSON.stringify({
      event: 'payment.captured',
      payload: { payment: { entity: { id: paymentId, order_id: orderId } } },
    });
    const whSig = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(webhookPayload)
      .digest('hex');

    const wh1 = await request(app)
      .post('/api/payments/webhook')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', whSig)
      .set('x-razorpay-event-id', 'evt_001')
      .send(webhookPayload);
    expect(wh1.status).toBe(200);
    expect(wh1.body.processed).toBe(true);

    const wh2 = await request(app)
      .post('/api/payments/webhook')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', whSig)
      .set('x-razorpay-event-id', 'evt_001')
      .send(webhookPayload);
    expect(wh2.status).toBe(200);
    expect(wh2.body.duplicate).toBe(true);
  });

  it('11. Approves certificate, generates PDF, verifies publicly without leaking email, then revokes', async () => {
    const issueRes = await adminAgent
      .post(`/api/admin/certificates/${new mongoose.Types.ObjectId()}/approve`)
      .send({ studentId, internshipId });
    expect(issueRes.status).toBe(201);
    issuedCertId = issueRes.body.data._id;
    issuedCertNumber = issueRes.body.data.certificateNumber;
    expect(issuedCertNumber).toMatch(/^INTQ-\d{4}-\d{6}$/);

    const dupCert = await adminAgent
      .post(`/api/admin/certificates/${new mongoose.Types.ObjectId()}/approve`)
      .send({ studentId, internshipId });
    expect(dupCert.status).toBe(409);

    const verifyRes = await request(app).get(`/api/certificates/verify/${issuedCertNumber}`);
    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.status).toBe('Valid');
    expect(verifyRes.body.certificate.email).toBeUndefined();
    expect(verifyRes.body.certificate.phone).toBeUndefined();

    const dlRes = await studentAgent.get(`/api/certificates/${issuedCertId}/download`);
    expect(dlRes.status).toBe(200);
    expect(dlRes.headers['content-type']).toContain('application/pdf');

    const revokeRes = await adminAgent
      .post(`/api/admin/certificates/${issuedCertId}/revoke`)
      .send({ reason: 'Post-issuance policy audit test revocation.' });
    expect(revokeRes.status).toBe(200);

    const verifyRevoked = await request(app).get(`/api/certificates/verify/${issuedCertNumber}`);
    expect(verifyRevoked.status).toBe(200);
    expect(verifyRevoked.body.status).toBe('Revoked');

    const auditCount = await AuditLog.countDocuments();
    expect(auditCount).toBeGreaterThanOrEqual(8);
  });

  it('12. Invalid profile role mutation is ignored and contact validation works', async () => {
    const profileRes = await studentAgent.patch('/api/auth/profile').send({
      fullName: 'Priya Verma Updated',
      role: 'admin',
    });
    expect(profileRes.status).toBe(200);
    expect(profileRes.body.user.role).toBe('student');
    expect(profileRes.body.user.fullName).toBe('Priya Verma Updated');

    const contactRes = await request(app).post('/api/contact').send({
      fullName: 'Visitor User',
      email: 'visitor@example.com',
      category: 'General Inquiry',
      subject: 'Internship start dates',
      message: 'When does the next cohort open for enrollment?',
    });
    expect(contactRes.status).toBe(201);
  });

  it('13. Admin applications, tasks, and analytics endpoints return real DB aggregations', async () => {
    const appsRes = await adminAgent.get('/api/admin/applications');
    expect(appsRes.status).toBe(200);
    expect(appsRes.body.data.length).toBe(1);
    expect(appsRes.body.data[0].paymentVerified).toBe(true);
    expect(appsRes.body.data[0].certificate.status).toBe('Revoked');

    const tasksRes = await adminAgent.get('/api/admin/tasks');
    expect(tasksRes.status).toBe(200);
    expect(tasksRes.body.data.length).toBe(1);

    const analyticsRes = await adminAgent.get('/api/admin/analytics?days=30');
    expect(analyticsRes.status).toBe(200);
    expect(analyticsRes.body.enrollmentsByDomain.length).toBe(1);
    expect(analyticsRes.body.paymentsByStatus.length).toBeGreaterThanOrEqual(1);
  });
});
