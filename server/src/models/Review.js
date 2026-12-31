import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    submissionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Submission',
      required: true,
      index: true,
    },
    submissionVersion: { type: Number, required: true, min: 1 },
    adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    decision: {
      type: String,
      enum: ['Approved', 'Revision Required', 'Rejected'],
      required: true,
    },
    feedback: { type: String, trim: true, default: '' },
    reviewedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Review = mongoose.model('Review', reviewSchema);
