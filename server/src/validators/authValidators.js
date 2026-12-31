import { z } from 'zod';

const strongPassword = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(100)
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number');

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name is required').max(120),
    email: z.string().trim().email('Valid email is required'),
    password: strongPassword,
    confirmPassword: z.string().optional(),
    phone: z.string().trim().min(8, 'Valid phone number is required').max(20),
    college: z.string().trim().min(2, 'College name is required').max(160),
    branch: z.string().trim().min(2, 'Course/branch is required').max(120),
    graduationYear: z.coerce.number().int().min(2000).max(2035),
    termsAccepted: z.literal(true, {
      errorMap: () => ({ message: 'You must accept the terms and unpaid disclosure.' }),
    }),
  })
  .refine((data) => !data.confirmPassword || data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  });

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10, 'Valid reset token is required'),
  password: strongPassword,
});

export const verifyEmailSchema = z.object({
  token: z.string().min(10, 'Valid verification token is required'),
});

const optionalUrl = z
  .string()
  .trim()
  .refine((v) => !v || /^https?:\/\/.+/i.test(v), 'Must be a valid http(s) URL')
  .optional();

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().min(8).max(20).optional(),
  college: z.string().trim().min(2).max(160).optional(),
  branch: z.string().trim().min(2).max(120).optional(),
  graduationYear: z.coerce.number().int().min(2000).max(2035).optional(),
  skills: z.array(z.string().trim().min(1).max(40)).max(25).optional(),
  githubProfile: optionalUrl,
  linkedinProfile: optionalUrl,
  portfolioUrl: optionalUrl,
  profileImage: optionalUrl,
});
