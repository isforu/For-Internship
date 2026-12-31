import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { AppError, asyncHandler } from '../middleware/errorMiddleware.js';
import {
  clearAuthCookie,
  generateOpaqueToken,
  hashToken,
  setAuthCookie,
  signAuthToken,
} from '../services/tokenService.js';
import { sendEmail } from '../services/emailService.js';
import { createNotification } from '../services/notificationService.js';
import { logAudit } from '../services/auditService.js';

export const register = asyncHandler(async (req, res) => {
  const { fullName, email, password, phone, college, branch, graduationYear } = req.body;

  const normalizedEmail = email.toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail }).lean();
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const { rawToken, tokenHash } = generateOpaqueToken();

  // Force student role regardless of any client payload
  const user = await User.create({
    fullName,
    email: normalizedEmail,
    passwordHash,
    role: 'student',
    phone,
    college,
    branch,
    graduationYear,
    emailVerificationTokenHash: tokenHash,
    emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
  });

  const jwtToken = signAuthToken(user);
  setAuthCookie(res, jwtToken);

  const verifyUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/verify-email?token=${rawToken}`;
  await sendEmail({
    to: user.email,
    subject: 'Verify your INTERNIQO account',
    text: `Welcome to INTERNIQO, ${user.fullName}! Verify your email here: ${verifyUrl}`,
  });

  await createNotification({
    userId: user._id,
    title: 'Welcome to INTERNIQO',
    message: 'Your student account is created. Explore open internships to begin building real projects.',
    type: 'registration',
  });

  await logAudit({
    actorId: user._id,
    action: 'USER_REGISTERED',
    entityType: 'User',
    entityId: user._id,
    ipAddress: req.ip,
    metadata: { email: user.email, role: user.role },
  });

  return res.status(201).json({
    success: true,
    message: 'Registration successful.',
    user: user.toJSON(),
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }
  if (!user.isActive) {
    throw new AppError('This account has been deactivated. Contact support.', 403);
  }

  const validPassword = await bcrypt.compare(password, user.passwordHash);
  if (!validPassword) {
    await logAudit({
      actorId: user._id,
      action: 'LOGIN_FAILED',
      entityType: 'User',
      entityId: user._id,
      ipAddress: req.ip,
    });
    throw new AppError('Invalid email or password.', 401);
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = signAuthToken(user);
  setAuthCookie(res, token);

  await logAudit({
    actorId: user._id,
    action: 'LOGIN_SUCCESS',
    entityType: 'User',
    entityId: user._id,
    ipAddress: req.ip,
  });

  return res.json({
    success: true,
    message: 'Signed in successfully.',
    user: user.toJSON(),
  });
});

export const logout = asyncHandler(async (req, res) => {
  if (req.user) {
    await logAudit({
      actorId: req.user._id,
      action: 'LOGOUT',
      entityType: 'User',
      entityId: req.user._id,
      ipAddress: req.ip,
    });
  }
  clearAuthCookie(res);
  return res.json({ success: true, message: 'Signed out successfully.' });
});

export const getMe = asyncHandler(async (req, res) => {
  return res.json({
    success: true,
    user: req.user.toJSON(),
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = [
    'fullName',
    'phone',
    'college',
    'branch',
    'graduationYear',
    'skills',
    'githubProfile',
    'linkedinProfile',
    'portfolioUrl',
    'profileImage',
  ];

  const updates = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  // Never allow role, isVerified, isActive or passwordHash via profile update
  const updated = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  await logAudit({
    actorId: req.user._id,
    action: 'PROFILE_UPDATED',
    entityType: 'User',
    entityId: req.user._id,
    ipAddress: req.ip,
    metadata: { fields: Object.keys(updates) },
  });

  return res.json({
    success: true,
    message: 'Profile updated successfully.',
    user: updated.toJSON(),
  });
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const tokenHash = hashToken(req.body.token);
  const user = await User.findOne({
    emailVerificationTokenHash: tokenHash,
    emailVerificationExpires: { $gt: new Date() },
  }).select('+emailVerificationTokenHash +emailVerificationExpires');

  if (!user) {
    throw new AppError('Invalid or expired verification token.', 400);
  }

  user.isVerified = true;
  user.emailVerificationTokenHash = undefined;
  user.emailVerificationExpires = undefined;
  await user.save();

  await logAudit({
    actorId: user._id,
    action: 'EMAIL_VERIFIED',
    entityType: 'User',
    entityId: user._id,
    ipAddress: req.ip,
  });

  return res.json({
    success: true,
    message: 'Email verified successfully.',
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email.toLowerCase() });
  // Always return generic message to prevent email enumeration
  if (user) {
    const { rawToken, tokenHash } = generateOpaqueToken();
    user.passwordResetTokenHash = tokenHash;
    user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();

    const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password?token=${rawToken}`;
    await sendEmail({
      to: user.email,
      subject: 'Reset your INTERNIQO password',
      text: `Use this link within 1 hour to reset your password: ${resetUrl}`,
    });

    await logAudit({
      actorId: user._id,
      action: 'PASSWORD_RESET_REQUESTED',
      entityType: 'User',
      entityId: user._id,
      ipAddress: req.ip,
    });
  }

  return res.json({
    success: true,
    message: 'If an account matches that email, a password reset link has been sent.',
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const tokenHash = hashToken(req.body.token);
  const user = await User.findOne({
    passwordResetTokenHash: tokenHash,
    passwordResetExpires: { $gt: new Date() },
  }).select('+passwordResetTokenHash +passwordResetExpires +passwordHash');

  if (!user) {
    throw new AppError('Invalid or expired password reset token.', 400);
  }

  user.passwordHash = await bcrypt.hash(req.body.password, 12);
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpires = undefined;
  user.tokenVersion = (user.tokenVersion || 0) + 1;
  await user.save();

  clearAuthCookie(res);

  await logAudit({
    actorId: user._id,
    action: 'PASSWORD_RESET_COMPLETED',
    entityType: 'User',
    entityId: user._id,
    ipAddress: req.ip,
  });

  return res.json({
    success: true,
    message: 'Password updated successfully. Please sign in with your new password.',
  });
});
