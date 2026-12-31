import mongoose from 'mongoose';

const certificateSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    internshipId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Internship',
      required: true,
      index: true,
    },
    certificateNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    recipientNameSnapshot: { type: String, required: true, trim: true },
    internshipTitleSnapshot: { type: String, required: true, trim: true },
    domainSnapshot: { type: String, trim: true, default: '' },
    durationSnapshot: { type: String, trim: true, default: '' },
    issuingOrganization: { type: String, default: 'INTERNIQO' },
    startDate: { type: Date },
    endDate: { type: Date },
    completionDate: { type: Date },
    issueDate: { type: Date, default: Date.now },
    status: { type: String, enum: ['Valid', 'Revoked'], default: 'Valid', index: true },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    pdfUrl: { type: String, default: '' },
    pdfPath: { type: String, default: '', select: false },
    revokedAt: { type: Date },
    revocationReason: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

certificateSchema.index({ studentId: 1, internshipId: 1 }, { unique: true });

export const Certificate = mongoose.model('Certificate', certificateSchema);
