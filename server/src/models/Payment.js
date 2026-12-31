import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    internshipId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Internship',
      required: true,
      index: true,
    },
    amount: { type: Number, required: true, min: 0 }, // Stored in smallest currency unit (paise for INR)
    currency: { type: String, default: 'INR' },
    razorpayOrderId: { type: String, required: true, unique: true, index: true },
    razorpayPaymentId: { type: String, unique: true, sparse: true, index: true },
    razorpaySignatureVerified: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ['Created', 'Pending', 'Paid', 'Failed', 'Refunded'],
      default: 'Created',
      index: true,
    },
    idempotencyKey: { type: String, unique: true, sparse: true },
    processedWebhookEventIds: [{ type: String }],
    failureReason: { type: String, trim: true, default: '' },
    refundId: { type: String, trim: true, default: '' },
    refundedAt: { type: Date },
    refundReason: { type: String, trim: true, default: '' },
    verifiedAt: { type: Date },
  },
  { timestamps: true }
);

export const Payment = mongoose.model('Payment', paymentSchema);
