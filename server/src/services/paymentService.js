import crypto from 'node:crypto';
import Razorpay from 'razorpay';
import { AppError } from '../middleware/errorMiddleware.js';

export function getRazorpayClient() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret || keyId.includes('your_key_id')) {
    return null;
  }
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

export async function createRazorpayOrder({ amountPaise, currency = 'INR', receipt, notes = {} }) {
  const client = getRazorpayClient();
  if (!client) {
    throw new AppError(
      'Razorpay credentials are not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in server/.env.',
      503
    );
  }
  return client.orders.create({
    amount: amountPaise,
    currency,
    receipt,
    notes,
  });
}

function timingSafeHexEquals(expectedHex, providedHex) {
  if (!expectedHex || !providedHex) return false;
  const a = Buffer.from(expectedHex, 'hex');
  const b = Buffer.from(providedHex, 'hex');
  if (a.length !== b.length || a.length === 0) return false;
  return crypto.timingSafeEqual(a, b);
}

export function verifyRazorpayPaymentSignature({
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
  secretOverride,
}) {
  const secret = secretOverride || process.env.RAZORPAY_KEY_SECRET;
  if (!secret) {
    throw new AppError('RAZORPAY_KEY_SECRET is not configured.', 503);
  }
  const payload = `${razorpayOrderId}|${razorpayPaymentId}`;
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return timingSafeHexEquals(expected, razorpaySignature);
}

export function verifyRazorpayWebhookSignature({ rawBody, signature, secretOverride }) {
  const secret = secretOverride || process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) {
    throw new AppError('RAZORPAY_WEBHOOK_SECRET is not configured.', 503);
  }
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  return timingSafeHexEquals(expected, signature);
}

/**
 * Fetches trusted payment state directly from Razorpay when live credentials
 * are configured. Returns null if Razorpay credentials are absent.
 */
export async function fetchTrustedRazorpayPayment(razorpayPaymentId) {
  const client = getRazorpayClient();
  if (!client || !razorpayPaymentId) return null;
  return client.payments.fetch(razorpayPaymentId);
}
