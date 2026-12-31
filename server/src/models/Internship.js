import mongoose from 'mongoose';

const internshipSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    domain: { type: String, required: true, trim: true, index: true },
    summary: { type: String, required: true, trim: true, maxlength: 400 },
    description: { type: String, required: true, trim: true },
    objectives: [{ type: String, trim: true }],
    learningOutcomes: [{ type: String, trim: true }],
    duration: { type: String, required: true, trim: true },
    durationWeeks: { type: Number, required: true, min: 1 },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
      index: true,
    },
    certificateFee: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'INR' },
    eligibility: { type: String, required: true, trim: true },
    skills: [{ type: String, trim: true }],
    startCondition: { type: String, trim: true, default: '' },
    taskReleasePolicy: { type: String, trim: true, default: '' },
    enrollmentStatus: {
      type: String,
      enum: ['Open', 'Closed'],
      default: 'Open',
      index: true,
    },
    isPublished: { type: Boolean, default: true, index: true },
    isFeatured: { type: Boolean, default: false, index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

internshipSchema.index({ title: 'text', domain: 'text', summary: 'text', skills: 'text' });

export const Internship = mongoose.model('Internship', internshipSchema);
