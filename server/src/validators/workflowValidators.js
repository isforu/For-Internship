import { z } from 'zod';

const safeProjectUrl = z
  .string()
  .trim()
  .url('Please enter a valid URL')
  .refine(
    (val) => {
      if (process.env.NODE_ENV === 'production') {
        return /^https:\/\//i.test(val);
      }
      return /^https?:\/\//i.test(val);
    },
    {
      message:
        process.env.NODE_ENV === 'production'
          ? 'HTTPS URL is required in production'
          : 'URL must start with http:// or https://',
    }
  );

export const createSubmissionSchema = z.object({
  internshipId: z.string().min(12, 'Valid internshipId is required'),
  taskId: z.string().min(12, 'Valid taskId is required'),
  githubUrl: safeProjectUrl.refine(
    (val) => /github\.com/i.test(val) || /^https?:\/\//i.test(val),
    'Valid GitHub repository URL is required'
  ),
  liveUrl: safeProjectUrl,
  description: z.string().trim().min(15, 'Provide at least 15 characters describing your solution').max(3000),
  technologies: z
    .union([
      z.array(z.string().trim().min(1).max(40)),
      z.string().transform((str) =>
        str
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      ),
    ])
    .default([]),
});

export const reviewSubmissionSchema = z
  .object({
    decision: z.enum(['Approved', 'Revision Required', 'Rejected']),
    feedback: z.string().trim().max(2000).default(''),
  })
  .refine(
    (data) =>
      data.decision === 'Approved' || (data.feedback && data.feedback.trim().length >= 5),
    {
      path: ['feedback'],
      message: 'Feedback (at least 5 characters) is required for revision requests or rejections.',
    }
  );

export const createOrderSchema = z.object({
  internshipId: z.string().min(12, 'Valid internshipId is required'),
});

export const verifyPaymentSchema = z.object({
  razorpayOrderId: z.string().min(5),
  razorpayPaymentId: z.string().min(5),
  razorpaySignature: z.string().min(10),
});

export const refundPaymentSchema = z.object({
  reason: z.string().trim().min(5, 'Refund reason is required').max(500),
});

export const approveCertificateSchema = z.object({
  studentId: z.string().min(12).optional(),
  internshipId: z.string().min(12).optional(),
});

export const revokeCertificateSchema = z.object({
  reason: z.string().trim().min(5, 'Revocation reason is required').max(500),
});
