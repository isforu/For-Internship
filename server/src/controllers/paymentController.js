import crypto from 'node:crypto';
import { Application } from '../models/Application.js';
import { Payment } from '../models/Payment.js';
import { Internship } from '../models/Internship.js';
import { AppError, asyncHandler } from '../middleware/errorMiddleware.js';
import {
  createRazorpayOrder,
  fetchTrustedRazorpayPayment,
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature,
} from '../services/paymentService.js';
import { createNotification } from '../services/notificationService.js';
import { logAudit } from '../services/auditService.js';

export const createPaymentOrder = asyncHandler(async (req, res) => {
  const { internshipId } = req.body;
  const studentId = req.user._id;

  const application = await Application.findOne({ studentId, internshipId });
  if (!application) {
    throw new AppError('You are not enrolled in this internship.', 404);
  }
  if (application.status !== 'Completed') {
    throw new AppError(
      'Certificate fee payment unlocks only after all mandatory tasks are approved and the internship is marked Completed.',
      400
    );
  }

  // Prevent duplicate paid transactions
  const existingPaid = await Payment.findOne({
    studentId,
    internshipId,
    status: 'Paid',
  }).lean();
  if (existingPaid) {
    throw new AppError('Certificate fee has already been paid for this internship.', 409);
  }

  // Never trust client amount — derive exclusively from DB snapshot
  const amountPaise = Math.round(Number(application.certificateFeeSnapshot) * 100);
  if (amountPaise <= 0) {
    throw new AppError('Invalid certificate fee amount.', 400);
  }

  // Idempotency: reuse recent unpaid order if matching header key is supplied
  const clientIdempotencyKey = req.headers['x-idempotency-key']
    ? String(req.headers['x-idempotency-key']).trim()
    : null;
  if (clientIdempotencyKey) {
    const existingOrder = await Payment.findOne({
      idempotencyKey: clientIdempotencyKey,
      studentId,
      internshipId,
    }).lean();
    if (existingOrder) {
      return res.json({
        success: true,
        reused: true,
        order: {
          id: existingOrder.razorpayOrderId,
          amount: existingOrder.amount,
          currency: existingOrder.currency,
          keyId: process.env.RAZORPAY_KEY_ID,
        },
        paymentId: existingOrder._id,
      });
    }
  }

  const internship = await Internship.findById(internshipId).select('title').lean();
  const receipt = `intq_${String(application._id).slice(-8)}_${Date.now().toString(36)}`;
  const idempotencyKey =
    clientIdempotencyKey || `${studentId}:${internshipId}:${amountPaise}:${receipt}`;

  const order = await createRazorpayOrder({
    amountPaise,
    currency: 'INR',
    receipt,
    notes: {
      studentId: String(studentId),
      internshipId: String(internshipId),
      internshipTitle: internship?.title || '',
    },
  });

  const payment = await Payment.create({
    studentId,
    internshipId,
    amount: amountPaise,
    currency: 'INR',
    razorpayOrderId: order.id,
    status: 'Created',
    idempotencyKey,
  });

  await logAudit({
    actorId: studentId,
    action: 'PAYMENT_ORDER_CREATED',
    entityType: 'Payment',
    entityId: payment._id,
    ipAddress: req.ip,
    metadata: { razorpayOrderId: order.id, amountPaise },
  });

  return res.status(201).json({
    success: true,
    order: {
      id: order.id,
      amount: amountPaise,
      currency: 'INR',
      keyId: process.env.RAZORPAY_KEY_ID,
    },
    paymentId: payment._id,
  });
});

export const verifyPayment = asyncHandler(async (req, res) => {
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

  const payment = await Payment.findOne({
    razorpayOrderId,
    studentId: req.user._id,
  });
  if (!payment) {
    throw new AppError('Payment order not found for this account.', 404);
  }

  // Idempotent return if already verified paid
  if (payment.status === 'Paid' && payment.razorpaySignatureVerified) {
    return res.json({
      success: true,
      message: 'Payment already verified.',
      data: payment,
    });
  }
  if (payment.status === 'Refunded') {
    throw new AppError('This payment has been refunded and cannot be re-verified.', 400);
  }

  // Prevent reusing one payment ID across multiple orders
  const duplicatePaymentId = await Payment.findOne({
    razorpayPaymentId,
    _id: { $ne: payment._id },
  }).lean();
  if (duplicatePaymentId) {
    throw new AppError('This Razorpay payment ID is already associated with another order.', 409);
  }

  const isValid = verifyRazorpayPaymentSignature({
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
  });

  if (!isValid) {
    payment.status = 'Failed';
    payment.failureReason = 'Invalid Razorpay signature';
    await payment.save();

    await logAudit({
      actorId: req.user._id,
      action: 'PAYMENT_SIGNATURE_FAILED',
      entityType: 'Payment',
      entityId: payment._id,
      ipAddress: req.ip,
      metadata: { razorpayOrderId },
    });

    throw new AppError('Payment signature verification failed.', 400);
  }

  // Cross-check trusted Razorpay API when live credentials are configured
  const trusted = await fetchTrustedRazorpayPayment(razorpayPaymentId);
  if (trusted) {
    const amountMatches = Number(trusted.amount) === Number(payment.amount);
    const currencyMatches = String(trusted.currency).toUpperCase() === String(payment.currency).toUpperCase();
    const orderMatches = String(trusted.order_id) === String(payment.razorpayOrderId);
    const validStatus = ['captured', 'authorized'].includes(String(trusted.status).toLowerCase());
    if (!amountMatches || !currencyMatches || !orderMatches || !validStatus) {
      payment.status = 'Failed';
      payment.failureReason = 'Trusted Razorpay verification mismatch';
      await payment.save();
      throw new AppError('Razorpay transaction details do not match order snapshot.', 400);
    }
  }

  payment.razorpayPaymentId = razorpayPaymentId;
  payment.razorpaySignatureVerified = true;
  payment.status = 'Paid';
  payment.verifiedAt = new Date();
  await payment.save();

  await createNotification({
    userId: req.user._id,
    userEmail: req.user.email,
    title: 'Certificate Fee Verified',
    message:
      'Your certificate fee payment has been verified. An authorized administrator will review and approve certificate issuance.',
    type: 'payment',
    sendMail: true,
  });

  await logAudit({
    actorId: req.user._id,
    action: 'PAYMENT_VERIFIED',
    entityType: 'Payment',
    entityId: payment._id,
    ipAddress: req.ip,
    metadata: { razorpayOrderId, razorpayPaymentId },
  });

  return res.json({
    success: true,
    message: 'Payment verified. Pending final authorized admin approval for certificate issuance.',
    data: payment,
  });
});

export const handleWebhook = asyncHandler(async (req, res) => {
  const signature = req.headers['x-razorpay-signature'];
  const rawBody = req.body; // Buffer from express.raw()

  if (!Buffer.isBuffer(rawBody)) {
    throw new AppError('Webhook requires raw request body.', 400);
  }

  const valid = verifyRazorpayWebhookSignature({ rawBody, signature });
  if (!valid) {
    return res.status(400).json({ success: false, message: 'Invalid webhook signature.' });
  }

  const event = JSON.parse(rawBody.toString('utf8'));
  const eventId =
    req.headers['x-razorpay-event-id'] ||
    crypto.createHash('sha256').update(rawBody).digest('hex');

  const entity = event?.payload?.payment?.entity;
  const refundEntity = event?.payload?.refund?.entity;
  const orderId = entity?.order_id;
  const paymentIdFromEvent = entity?.id || refundEntity?.payment_id;

  const payment = orderId
    ? await Payment.findOne({ razorpayOrderId: orderId })
    : paymentIdFromEvent
      ? await Payment.findOne({ razorpayPaymentId: paymentIdFromEvent })
      : null;

  if (!payment) {
    return res.json({ success: true, ignored: true });
  }

  // Idempotency check prevents duplicate webhook processing
  if (payment.processedWebhookEventIds.includes(eventId)) {
    return res.json({ success: true, duplicate: true });
  }

  if (event.event === 'payment.captured') {
    // Reject mismatched amount/currency events
    if (
      (entity?.amount !== undefined && Number(entity.amount) !== Number(payment.amount)) ||
      (entity?.currency && String(entity.currency).toUpperCase() !== String(payment.currency).toUpperCase())
    ) {
      await logAudit({
        action: 'WEBHOOK_AMOUNT_MISMATCH',
        entityType: 'Payment',
        entityId: payment._id,
        metadata: { eventId, expected: payment.amount, received: entity?.amount },
      });
      return res.status(400).json({
        success: false,
        message: 'Webhook payment amount or currency mismatch.',
      });
    }

    if (payment.status !== 'Paid' && payment.status !== 'Refunded') {
      payment.status = 'Paid';
      payment.razorpayPaymentId = entity.id || payment.razorpayPaymentId;
      payment.razorpaySignatureVerified = true;
      payment.verifiedAt = new Date();

      await createNotification({
        userId: payment.studentId,
        title: 'Certificate Fee Confirmed',
        message:
          'Your payment has been confirmed via Razorpay. Final certificate issuance awaits authorized admin approval.',
        type: 'payment',
      });
    }
  } else if (event.event === 'payment.failed' && payment.status !== 'Paid' && payment.status !== 'Refunded') {
    payment.status = 'Failed';
    payment.failureReason = entity?.error_description || 'Payment failed via webhook';
  } else if (event.event === 'refund.processed' && payment.status === 'Paid') {
    payment.status = 'Refunded';
    payment.refundId = refundEntity?.id || payment.refundId || `wh-refund-${eventId}`;
    payment.refundedAt = new Date();
    payment.refundReason = payment.refundReason || 'Processed via Razorpay webhook';
  }

  payment.processedWebhookEventIds.push(eventId);
  await payment.save();

  await logAudit({
    action: `WEBHOOK_${String(event.event).toUpperCase().replace(/\./g, '_')}`,
    entityType: 'Payment',
    entityId: payment._id,
    metadata: { eventId, orderId: payment.razorpayOrderId },
  });

  return res.json({ success: true, processed: true });
});
