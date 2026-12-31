import { z } from 'zod';

export const contactSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(100),
  email: z.string().trim().email('Valid email is required'),
  category: z.enum([
    'General Inquiry',
    'Internship Enrollment',
    'Task & Submission Support',
    'Payment & Certificate Fee',
    'Certificate Verification',
  ]),
  subject: z.string().trim().min(4, 'Subject is too short').max(140),
  message: z.string().trim().min(15, 'Message must be at least 15 characters').max(2000),
});
