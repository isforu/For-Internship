import { z } from 'zod';

export const createInternshipSchema = z.object({
  title: z.string().trim().min(4).max(160),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, 'Slug may contain only lowercase letters, numbers, and hyphens')
    .optional(),
  domain: z.string().trim().min(2).max(80),
  summary: z.string().trim().min(10).max(400),
  description: z.string().trim().min(20).max(5000),
  objectives: z.array(z.string().trim().min(2)).default([]),
  learningOutcomes: z.array(z.string().trim().min(2)).default([]),
  duration: z.string().trim().min(2).max(40),
  durationWeeks: z.coerce.number().int().min(1).max(52),
  difficulty: z.enum(['Beginner', 'Intermediate', 'Advanced']).default('Beginner'),
  certificateFee: z.coerce.number().min(0).max(50000),
  eligibility: z.string().trim().min(5).max(500),
  skills: z.array(z.string().trim().min(1)).default([]),
  startCondition: z.string().trim().max(400).optional(),
  taskReleasePolicy: z.string().trim().max(400).optional(),
  enrollmentStatus: z.enum(['Open', 'Closed']).default('Open'),
  isPublished: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
});

export const updateInternshipSchema = createInternshipSchema.partial();

export const applyInternshipSchema = z.object({
  termsAccepted: z.literal(true, {
    errorMap: () => ({
      message: 'You must accept the unpaid participation terms and certificate fee disclosure.',
    }),
  }),
});

export const createTaskSchema = z.object({
  internshipId: z.string().min(12, 'Valid internshipId is required'),
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().min(10).max(4000),
  learningObjectives: z.array(z.string().trim()).default([]),
  requirements: z.array(z.string().trim()).default([]),
  instructions: z.string().trim().max(5000).optional(),
  estimatedTime: z.string().trim().max(80).optional(),
  deadline: z.coerce.date().optional(),
  order: z.coerce.number().int().min(1),
  isMandatory: z.boolean().default(true),
});

export const updateTaskSchema = createTaskSchema.partial().omit({ internshipId: true });
