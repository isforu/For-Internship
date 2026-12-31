import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
  {
    internshipId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Internship',
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, required: true, trim: true },
    learningObjectives: [{ type: String, trim: true }],
    requirements: [{ type: String, trim: true }],
    instructions: { type: String, trim: true, default: '' },
    estimatedTime: { type: String, trim: true, default: '' },
    deadline: { type: Date },
    order: { type: Number, required: true, min: 1 },
    isMandatory: { type: Boolean, default: true },
  },
  { timestamps: true }
);

taskSchema.index({ internshipId: 1, order: 1 }, { unique: true });

export const Task = mongoose.model('Task', taskSchema);
