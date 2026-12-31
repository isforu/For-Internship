import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    internshipId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Internship',
      required: true,
      index: true,
    },
    taskId: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', required: true, index: true },
    githubUrl: { type: String, required: true, trim: true },
    liveUrl: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    technologies: [{ type: String, trim: true }],
    attachments: [{ url: String, filename: String, mimeType: String, size: Number }],
    version: { type: Number, required: true, min: 1, default: 1 },
    status: {
      type: String,
      enum: ['Submitted', 'Under Review', 'Approved', 'Revision Required', 'Rejected'],
      default: 'Submitted',
      index: true,
    },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

submissionSchema.index({ studentId: 1, taskId: 1, version: -1 });

export const Submission = mongoose.model('Submission', submissionSchema);
