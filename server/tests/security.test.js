import crypto from 'node:crypto';
import fs from 'node:fs';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from '../src/app.js';
import {
  generateOpaqueToken,
  getCookieOptions,
  hashToken,
  signAuthToken,
  verifyJwt,
} from '../src/services/tokenService.js';
import {
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature,
} from '../src/services/paymentService.js';
import { generateCertificatePdf } from '../src/services/certificateService.js';
import { registerSchema } from '../src/validators/authValidators.js';
import {
  createSubmissionSchema,
  reviewSubmissionSchema,
} from '../src/validators/workflowValidators.js';
import { contactSchema } from '../src/validators/publicValidators.js';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'interniqo-unit-test-secret-minimum-32-chars';

describe('INTERNIQO Phase 2 — Security, Crypto, Validation & API Guard Tests', () => {
  it('1. JWT signs, verifies, and cookie flags enforce httpOnly', () => {
    const token = signAuthToken({ _id: '507f1f77bcf86cd799439011', role: 'student', tokenVersion: 2 });
    const decoded = verifyJwt(token);
    expect(decoded.sub).toBe('507f1f77bcf86cd799439011');
    expect(decoded.role).toBe('student');
    expect(decoded.tv).toBe(2);

    const cookieOpts = getCookieOptions();
    expect(cookieOpts.httpOnly).toBe(true);
    expect(cookieOpts.path).toBe('/');
  });

  it('2. Opaque token hashing is deterministic SHA-256 and never equals raw token', () => {
    const { rawToken, tokenHash } = generateOpaqueToken();
    expect(rawToken).not.toBe(tokenHash);
    expect(hashToken(rawToken)).toBe(tokenHash);
  });

  it('3. Razorpay payment & webhook HMAC-SHA256 verification rejects tampering', () => {
    const keySecret = 'rzp_unit_secret';
    const orderId = 'order_unit_1';
    const paymentId = 'pay_unit_1';
    const goodSig = crypto
      .createHmac('sha256', keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    expect(
      verifyRazorpayPaymentSignature({
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: goodSig,
        secretOverride: keySecret,
      })
    ).toBe(true);

    expect(
      verifyRazorpayPaymentSignature({
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: '0'.repeat(64),
        secretOverride: keySecret,
      })
    ).toBe(false);

    const whSecret = 'wh_unit_secret';
    const rawBody = Buffer.from(JSON.stringify({ event: 'payment.captured' }));
    const goodWhSig = crypto.createHmac('sha256', whSecret).update(rawBody).digest('hex');
    expect(
      verifyRazorpayWebhookSignature({ rawBody, signature: goodWhSig, secretOverride: whSecret })
    ).toBe(true);
    expect(
      verifyRazorpayWebhookSignature({
        rawBody: Buffer.from(JSON.stringify({ event: 'tampered' })),
        signature: goodWhSig,
        secretOverride: whSecret,
      })
    ).toBe(false);
  });

  it('4. Zod validators enforce strong passwords, terms acceptance, safe URLs, and review feedback', () => {
    const weakPass = registerSchema.safeParse({
      fullName: 'Test Student',
      email: 'test@college.edu',
      password: 'weak',
      phone: '9876543210',
      college: 'Demo College',
      branch: 'CS',
      graduationYear: 2027,
      termsAccepted: true,
    });
    expect(weakPass.success).toBe(false);

    const badSub = createSubmissionSchema.safeParse({
      internshipId: '507f1f77bcf86cd799439011',
      taskId: '507f1f77bcf86cd799439012',
      githubUrl: 'javascript:alert(1)',
      liveUrl: 'not-a-url',
      description: 'Short',
    });
    expect(badSub.success).toBe(false);

    const badReview = reviewSubmissionSchema.safeParse({
      decision: 'Revision Required',
      feedback: '',
    });
    expect(badReview.success).toBe(false);

    const okReview = reviewSubmissionSchema.safeParse({
      decision: 'Revision Required',
      feedback: 'Add input validation and tests.',
    });
    expect(okReview.success).toBe(true);
  });

  it('5. PDFKit + QRCode generates a valid A4 PDF certificate file', async () => {
    const { pdfPath } = await generateCertificatePdf({
      certificateNumber: 'INTQ-TEST-000001',
      studentName: 'Test Student',
      internshipTitle: 'Full Stack Development Internship',
      domain: 'Full Stack Development',
      duration: '8 Weeks',
      startDate: new Date('2026-09-01'),
      endDate: new Date('2026-10-27'),
      issueDate: new Date('2026-11-01'),
      verificationUrl: 'http://localhost:5173/verify-certificate?id=INTQ-TEST-000001',
    });

    expect(fs.existsSync(pdfPath)).toBe(true);
    const stat = fs.statSync(pdfPath);
    expect(stat.size).toBeGreaterThan(2000);
    // Verify PDF magic bytes %PDF
    const header = fs.readFileSync(pdfPath).subarray(0, 4).toString('ascii');
    expect(header).toBe('%PDF');
    fs.unlinkSync(pdfPath);
  });

  it('6. Express routes enforce 401 on protected endpoints, 400 on bad payloads, and 404 on unknown routes', async () => {
    const health = await request(app).get('/api/health');
    expect(health.status).toBe(200);
    expect(health.body.success).toBe(true);

    const me = await request(app).get('/api/auth/me');
    expect(me.status).toBe(401);

    const adminDash = await request(app).get('/api/admin/dashboard');
    expect(adminDash.status).toBe(401);

    const badApply = await request(app).post('/api/internships/123/apply').send({});
    expect(badApply.status).toBe(401);

    const badContact = await request(app).post('/api/contact').send({ fullName: 'A' });
    expect(badContact.status).toBe(400);
    expect(contactSchema.safeParse({ fullName: 'A' }).success).toBe(false);

    const badWebhook = await request(app)
      .post('/api/payments/webhook')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', '0'.repeat(64))
      .send(JSON.stringify({ event: 'payment.captured' }));
    expect([400, 503]).toContain(badWebhook.status);

    const missing = await request(app).get('/api/does-not-exist');
    expect(missing.status).toBe(404);
  });
});
