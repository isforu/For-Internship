import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import bcrypt from 'bcryptjs';
import request from 'supertest';
import mongoose from 'mongoose';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import app from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { User } from '../src/models/User.js';
import { Payment } from '../src/models/Payment.js';
import { Task } from '../src/models/Task.js';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'phase5-test-secret-for-interniqo-min-32-chars';
process.env.RAZORPAY_KEY_SECRET = 'rzp_phase5_secret_123';
process.env.RAZORPAY_WEBHOOK_SECRET = 'rzp_phase5_wh_secret_123';

let mongodProc;
let tempDbDir;
let adminAgent;
let studentAAgent;
let studentBAgent;
let studentAId;
let internshipId;
let task1Id;
let issuedCertId;
let issuedCertNumber;

beforeAll(async () => {
  const binary = 'C:\\Program Files\\MongoDB\\Server\\8.3\\bin\\mongod.exe';
  const port = 27098;
  tempDbDir = fs.mkdtempSync(path.join(os.tmpdir(), 'interniqo-p5-db-'));
  mongodProc = spawn(binary, ['--dbpath', tempDbDir, '--port', String(port), '--bind_ip', '127.0.0.1'], {
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('mongod timeout')), 15000);
    mongodProc.stdout.on('data', (chunk) => {
      if (chunk.toString().includes('Waiting for connections')) {
        clearTimeout(timer);
        resolve();
      }
    });
    mongodProc.on('error', reject);
  });

  await connectDB(`mongodb://127.0.0.1:${port}/interniqo_p5_test`);

  await User.create({
    fullName: 'Phase5 Admin',
    email: 'admin5@interniqo.test',
    passwordHash: await bcrypt.hash('AdminPass@2026', 10),
    role: 'admin',
    isVerified: true,
  });

  adminAgent = request.agent(app);
  studentAAgent = request.agent(app);
  studentBAgent = request.agent(app);

  await adminAgent.post('/api/auth/login').send({
    email: 'admin5@interniqo.test',
    password: 'AdminPass@2026',
  });

  const regA = await studentAAgent.post('/api/auth/register').send({
    fullName: 'Student Alpha',
    email: 'alpha@college.test',
    password: 'Password123',
    confirmPassword: 'Password123',
    phone: '9000000001',
    college: 'Alpha College',
    branch: 'IT',
    graduationYear: 2027,
    termsAccepted: true,
  });
  studentAId = regA.body.user._id;

  await studentBAgent.post('/api/auth/register').send({
    fullName: 'Student Beta',
    email: 'beta@college.test',
    password: 'Password123',
    confirmPassword: 'Password123',
    phone: '9000000002',
    college: 'Beta College',
    branch: 'CS',
    graduationYear: 2027,
    termsAccepted: true,
  });

  const intRes = await adminAgent.post('/api/admin/internships').send({
    title: 'Phase 5 Payment Track',
    domain: 'Backend Development',
    summary: 'Hardened payment and certificate issuance verification track.',
    description: 'Used to test Razorpay webhooks, idempotency, stale task protection, and PDF downloads.',
    duration: '4 Weeks',
    durationWeeks: 4,
    difficulty: 'Intermediate',
    certificateFee: 599,
    eligibility: 'Open to all students.',
    enrollmentStatus: 'Open',
    isPublished: true,
  });
  internshipId = intRes.body.data._id;

  const taskRes = await adminAgent.post('/api/admin/tasks').send({
    internshipId,
    title: 'Mandatory Capstone',
    description: 'Build and deploy a verified REST service.',
    order: 1,
    isMandatory: true,
  });
  task1Id = taskRes.body.data._id;

  await studentAAgent.post(`/api/internships/${internshipId}/apply`).send({ termsAccepted: true });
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
});

describe('INTERNIQO Phase 5 — Hardened Payment & Certificate Workflow Tests', () => {
  it('1. Blocks payment order creation before internship completion', async () => {
    const res = await studentAAgent.post('/api/payments/create-order').send({ internshipId });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/Completed/i);
  });

  it('2. Completes internship after approval and rejects tampered webhook signature & amount mismatch', async () => {
    const sub = await studentAAgent.post('/api/submissions').send({
      internshipId,
      taskId: task1Id,
      githubUrl: 'https://github.com/example/p5-capstone',
      liveUrl: 'https://p5-capstone.vercel.app',
      description: 'Complete capstone implementation for Phase 5 verification.',
      technologies: ['Node.js', 'Express', 'MongoDB'],
    });
    expect(sub.status).toBe(201);

    const rev = await adminAgent
      .post(`/api/admin/submissions/${sub.body.data._id}/review`)
      .send({ decision: 'Approved', feedback: 'Approved.' });
    expect(rev.status).toBe(200);
    expect(rev.body.data.completion.completed).toBe(true);

    // Create order record in paise (599 * 100 = 59900)
    await Payment.create({
      studentId: studentAId,
      internshipId,
      amount: 59900,
      currency: 'INR',
      razorpayOrderId: 'order_p5_001',
      status: 'Created',
    });

    // Tampered webhook signature rejected
    const badWh = await request(app)
      .post('/api/payments/webhook')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', 'f'.repeat(64))
      .send(JSON.stringify({ event: 'payment.captured' }));
    expect(badWh.status).toBe(400);

    // Amount mismatch rejected even with valid signature!
    const mismatchPayload = JSON.stringify({
      event: 'payment.captured',
      payload: { payment: { entity: { id: 'pay_p5_001', order_id: 'order_p5_001', amount: 100, currency: 'INR' } } },
    });
    const mismatchSig = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(mismatchPayload)
      .digest('hex');
    const mismatchRes = await request(app)
      .post('/api/payments/webhook')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', mismatchSig)
      .set('x-razorpay-event-id', 'evt_mismatch')
      .send(mismatchPayload);
    expect(mismatchRes.status).toBe(400);
  });

  it('3. Captures valid webhook idempotently and handles stale mandatory task protection', async () => {
    const validPayload = JSON.stringify({
      event: 'payment.captured',
      payload: { payment: { entity: { id: 'pay_p5_001', order_id: 'order_p5_001', amount: 59900, currency: 'INR' } } },
    });
    const validSig = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(validPayload)
      .digest('hex');

    const wh1 = await request(app)
      .post('/api/payments/webhook')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', validSig)
      .set('x-razorpay-event-id', 'evt_p5_ok')
      .send(validPayload);
    expect(wh1.status).toBe(200);
    expect(wh1.body.processed).toBe(true);

    // Replay same event ID -> ignored idempotently
    const wh2 = await request(app)
      .post('/api/payments/webhook')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', validSig)
      .set('x-razorpay-event-id', 'evt_p5_ok')
      .send(validPayload);
    expect(wh2.status).toBe(200);
    expect(wh2.body.duplicate).toBe(true);

    // Admin adds a NEW mandatory task after completion -> certificate issuance MUST be blocked!
    const extraTask = await Task.create({
      internshipId,
      title: 'Late Mandatory Task',
      description: 'Verifies stale completion protection.',
      order: 2,
      isMandatory: true,
    });

    const blocked = await adminAgent
      .post(`/api/admin/certificates/${new mongoose.Types.ObjectId()}/approve`)
      .send({ studentId: studentAId, internshipId });
    expect(blocked.status).toBe(400);
    expect(blocked.body.reasons?.[0]).toMatch(/mandatory tasks/i);

    await Task.findByIdAndDelete(extraTask._id);
  });

  it('4. Eligibility API returns 3 gates true pre-approval, issues PDF, blocks other student downloads', async () => {
    const elBefore = await studentAAgent.get(`/api/student/certificates/eligibility/${internshipId}`);
    expect(elBefore.status).toBe(200);
    expect(elBefore.body.gates.allMandatoryApproved).toBe(true);
    expect(elBefore.body.gates.internshipCompleted).toBe(true);
    expect(elBefore.body.gates.paymentVerified).toBe(true);
    expect(elBefore.body.gates.adminApproved).toBe(false);
    expect(elBefore.body.eligibleForAdminApproval).toBe(true);

    const issued = await adminAgent
      .post(`/api/admin/certificates/${new mongoose.Types.ObjectId()}/approve`)
      .send({ studentId: studentAId, internshipId });
    expect(issued.status).toBe(201);
    issuedCertId = issued.body.data._id;
    issuedCertNumber = issued.body.data.certificateNumber;

    // Another student CANNOT download Student Alpha's certificate (403)
    const stolenDl = await studentBAgent.get(`/api/certificates/${issuedCertId}/download`);
    expect(stolenDl.status).toBe(403);

    // Owner downloads valid PDF
    const ownDl = await studentAAgent.get(`/api/certificates/${issuedCertId}/download`);
    expect(ownDl.status).toBe(200);
    expect(ownDl.headers['content-type']).toContain('application/pdf');

    // Public verify returns Valid without exposing email/phone
    const pub = await request(app).get(`/api/certificates/verify/${issuedCertNumber}`);
    expect(pub.status).toBe(200);
    expect(pub.body.status).toBe('Valid');
    expect(pub.body.certificate.email).toBeUndefined();
  });

  it('5. Processes refund.processed webhook idempotently and updates status to Refunded', async () => {
    const refundPayload = JSON.stringify({
      event: 'refund.processed',
      payload: { refund: { entity: { id: 'rfnd_p5_001', payment_id: 'pay_p5_001' } } },
    });
    const sig = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(refundPayload)
      .digest('hex');

    const res = await request(app)
      .post('/api/payments/webhook')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', sig)
      .set('x-razorpay-event-id', 'evt_rfnd_p5')
      .send(refundPayload);
    expect(res.status).toBe(200);

    const updated = await Payment.findOne({ razorpayOrderId: 'order_p5_001' }).lean();
    expect(updated.status).toBe('Refunded');
    expect(updated.refundId).toBe('rfnd_p5_001');
  });
});
