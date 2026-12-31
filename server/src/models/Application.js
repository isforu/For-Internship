import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    internshipId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Internship',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['Enrolled', 'Completed', 'Withdrawn'],
      default: 'Enrolled',
      index: true,
    },
    enrolledAt: { type: Date, default: Date.now },
    completedAt: { type: Date },
    certificateFeeSnapshot: { type: Number, required: true, min: 0 },
    termsAcceptedAt: { type: Date, required: true, default: Date.now },
  },
  { timestamps: true }
);

// Prevent duplicate enrollments for the same student & internship
applicationSchema.index({ studentId: 1, internshipId: 1 }, { unique: true });

export const Application = mongoose.model('Application', applicationSchema);
