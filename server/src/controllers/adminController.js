import mongoose from 'mongoose';
import { Internship } from '../models/Internship.js';
import { Task } from '../models/Task.js';
import { Submission } from '../models/Submission.js';
import { Review } from '../models/Review.js';
import { Application } from '../models/Application.js';
import { Payment } from '../models/Payment.js';
import { Certificate } from '../models/Certificate.js';
import { User } from '../models/User.js';
import { AuditLog, ContactMessage } from '../models/SystemModels.js';
import { AppError, asyncHandler } from '../middleware/errorMiddleware.js';
import { evaluateAndUpdateCompletion } from '../services/completionService.js';
import { createNotification } from '../services/notificationService.js';
import { logAudit } from '../services/auditService.js';
import {
  checkCertificateEligibility,
  generateCertificateNumber,
  generateCertificatePdf,
} from '../services/certificateService.js';
import { getRazorpayClient } from '../services/paymentService.js';

function toSlug(title = '') {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const getAdminDashboard = asyncHandler(async (_req, res) => {
  const [
    totalStudents,
    totalInternships,
    activeInternships,
    totalEnrollments,
    pendingSubmissions,
    approvedSubmissions,
    successfulPayments,
    certificatesIssued,
    revenueAgg,
  ] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    Internship.countDocuments(),
    Internship.countDocuments({ isPublished: true, enrollmentStatus: 'Open' }),
    Application.countDocuments(),
    Submission.countDocuments({ status: { $in: ['Submitted', 'Under Review'] } }),
    Submission.countDocuments({ status: 'Approved' }),
    Payment.countDocuments({ status: 'Paid' }),
    Certificate.countDocuments({ status: 'Valid' }),
    Payment.aggregate([
      { $match: { status: 'Paid' } },
      { $group: { _id: null, totalPaise: { $sum: '$amount' } } },
    ]),
  ]);

  return res.json({
    success: true,
    stats: {
      totalStudents,
      totalInternships,
      activeInternships,
      totalEnrollments,
      pendingSubmissions,
      approvedSubmissions,
      pendingReviews: pendingSubmissions,
      successfulPayments,
      totalRevenueInr: (revenueAgg[0]?.totalPaise || 0) / 100,
      certificatesIssued,
    },
  });
});

export const listStudents = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
  const [students, total] = await Promise.all([
    User.find({ role: 'student' })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments({ role: 'student' }),
  ]);
  return res.json({
    success: true,
    data: students,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  });
});

export const toggleStudentStatus = asyncHandler(async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, role: 'student' });
  if (!user) throw new AppError('Student not found.', 404);
  user.isActive = Boolean(req.body.isActive);
  if (!user.isActive) user.tokenVersion = (user.tokenVersion || 0) + 1;
  await user.save();

  await logAudit({
    actorId: req.user._id,
    action: user.isActive ? 'STUDENT_ACTIVATED' : 'STUDENT_DEACTIVATED',
    entityType: 'User',
    entityId: user._id,
    ipAddress: req.ip,
  });

  return res.json({ success: true, data: user.toJSON() });
});

export const listAdminInternships = asyncHandler(async (_req, res) => {
  const data = await Internship.find().sort({ createdAt: -1 }).lean();
  return res.json({ success: true, data });
});

export const createInternship = asyncHandler(async (req, res) => {
  const slug = req.body.slug || toSlug(req.body.title);
  const internship = await Internship.create({
    ...req.body,
    slug,
    createdBy: req.user._id,
  });

  await logAudit({
    actorId: req.user._id,
    action: 'INTERNSHIP_CREATED',
    entityType: 'Internship',
    entityId: internship._id,
    ipAddress: req.ip,
    metadata: { title: internship.title, certificateFee: internship.certificateFee },
  });

  return res.status(201).json({ success: true, data: internship });
});

export const updateInternship = asyncHandler(async (req, res) => {
  const internship = await Internship.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!internship) throw new AppError('Internship not found.', 404);

  await logAudit({
    actorId: req.user._id,
    action: 'INTERNSHIP_UPDATED',
    entityType: 'Internship',
    entityId: internship._id,
    ipAddress: req.ip,
    metadata: { updatedFields: Object.keys(req.body) },
  });

  return res.json({ success: true, data: internship });
});

export const deleteInternship = asyncHandler(async (req, res) => {
  const internship = await Internship.findByIdAndDelete(req.params.id);
  if (!internship) throw new AppError('Internship not found.', 404);

  await Task.deleteMany({ internshipId: internship._id });
  await logAudit({
    actorId: req.user._id,
    action: 'INTERNSHIP_DELETED',
    entityType: 'Internship',
    entityId: internship._id,
    ipAddress: req.ip,
    metadata: { title: internship.title },
  });

  return res.json({ success: true, message: 'Internship deleted.' });
});

export const createTask = asyncHandler(async (req, res) => {
  const internship = await Internship.findById(req.body.internshipId);
  if (!internship) throw new AppError('Parent internship not found.', 404);

  const task = await Task.create(req.body);

  await logAudit({
    actorId: req.user._id,
    action: 'TASK_CREATED',
    entityType: 'Task',
    entityId: task._id,
    ipAddress: req.ip,
    metadata: { internshipId: String(internship._id), title: task.title },
  });

  return res.status(201).json({ success: true, data: task });
});

export const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!task) throw new AppError('Task not found.', 404);

  await logAudit({
    actorId: req.user._id,
    action: 'TASK_UPDATED',
    entityType: 'Task',
    entityId: task._id,
    ipAddress: req.ip,
  });

  return res.json({ success: true, data: task });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) throw new AppError('Task not found.', 404);

  await logAudit({
    actorId: req.user._id,
    action: 'TASK_DELETED',
    entityType: 'Task',
    entityId: task._id,
    ipAddress: req.ip,
  });

  return res.json({ success: true, message: 'Task deleted.' });
});

export const listAdminSubmissions = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status && req.query.status !== 'All') filter.status = req.query.status;
  if (req.query.internshipId && mongoose.Types.ObjectId.isValid(req.query.internshipId)) {
    filter.internshipId = req.query.internshipId;
  }
  if (req.query.taskId && mongoose.Types.ObjectId.isValid(req.query.taskId)) {
    filter.taskId = req.query.taskId;
  }
  if (req.query.studentId && mongoose.Types.ObjectId.isValid(req.query.studentId)) {
    filter.studentId = req.query.studentId;
  }

  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));

  const [data, total] = await Promise.all([
    Submission.find(filter)
      .populate('studentId', 'fullName email college')
      .populate('internshipId', 'title domain')
      .populate('taskId', 'title order isMandatory')
      .sort({ submittedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Submission.countDocuments(filter),
  ]);

  return res.json({
    success: true,
    data,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  });
});

export const reviewSubmission = asyncHandler(async (req, res) => {
  const { decision, feedback } = req.body;
  const submission = await Submission.findById(req.params.id);
  if (!submission) throw new AppError('Submission not found.', 404);

  submission.status = decision;
  await submission.save();

  const review = await Review.create({
    submissionId: submission._id,
    submissionVersion: submission.version,
    adminId: req.user._id,
    decision,
    feedback,
    reviewedAt: new Date(),
  });

  const [student, task] = await Promise.all([
    User.findById(submission.studentId).select('email fullName').lean(),
    Task.findById(submission.taskId).select('title').lean(),
  ]);

  await createNotification({
    userId: submission.studentId,
    userEmail: student?.email,
    title: `Submission ${decision}: ${task?.title || 'Task'}`,
    message:
      feedback || `Your submission v${submission.version} has been marked as ${decision}.`,
    type: 'review',
    sendMail: true,
  });

  await logAudit({
    actorId: req.user._id,
    action: `SUBMISSION_${decision.toUpperCase().replace(/\s+/g, '_')}`,
    entityType: 'Submission',
    entityId: submission._id,
    ipAddress: req.ip,
    metadata: { version: submission.version, feedback },
  });

  // Automatically trigger completion engine when approved
  let completion = null;
  if (decision === 'Approved') {
    completion = await evaluateAndUpdateCompletion({
      studentId: submission.studentId,
      internshipId: submission.internshipId,
      actorId: req.user._id,
    });
  }

  return res.json({
    success: true,
    message: `Submission marked as ${decision}.`,
    data: { submission, review, completion },
  });
});

export const listAdminPayments = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status && req.query.status !== 'All') filter.status = req.query.status;

  const data = await Payment.find(filter)
    .populate('studentId', 'fullName email')
    .populate('internshipId', 'title domain certificateFee')
    .sort({ createdAt: -1 })
    .lean();

  return res.json({ success: true, data });
});

export const refundPayment = asyncHandler(async (req, res) => {
  const payment = await Payment.findById(req.params.id);
  if (!payment) throw new AppError('Payment record not found.', 404);
  if (payment.status !== 'Paid') {
    throw new AppError('Only verified paid transactions can be refunded.', 400);
  }

  const client = getRazorpayClient();
  let refundId = `manual-refund-${Date.now()}`;
  if (client && payment.razorpayPaymentId) {
    const rzpRefund = await client.payments.refund(payment.razorpayPaymentId, {
      amount: payment.amount,
      notes: { reason: req.body.reason },
    });
    refundId = rzpRefund.id;
  }

  payment.status = 'Refunded';
  payment.refundId = refundId;
  payment.refundedAt = new Date();
  payment.refundReason = req.body.reason;
  await payment.save();

  await logAudit({
    actorId: req.user._id,
    action: 'PAYMENT_REFUNDED',
    entityType: 'Payment',
    entityId: payment._id,
    ipAddress: req.ip,
    metadata: { refundId, reason: req.body.reason },
  });

  return res.json({ success: true, message: 'Payment marked refunded.', data: payment });
});

export const listAdminCertificates = asyncHandler(async (_req, res) => {
  const data = await Certificate.find()
    .populate('studentId', 'fullName email')
    .populate('internshipId', 'title domain')
    .sort({ issueDate: -1 })
    .lean();
  return res.json({ success: true, data });
});

/**
 * Approves & generates a certificate ONLY after all 4 mandatory conditions pass:
 * 1. Internship Completed (all mandatory tasks approved)
 * 2. Verified Paid Razorpay transaction
 * 3. No duplicate existing certificate
 * 4. Authorized admin approval (this route)
 */
export const approveAndIssueCertificate = asyncHandler(async (req, res) => {
  let studentId = req.body.studentId;
  let internshipId = req.body.internshipId;

  // Support calling POST /api/admin/certificates/:id/approve with an Application ID or Certificate ID
  if (!studentId || !internshipId) {
    const application = await Application.findById(req.params.id).lean();
    if (application) {
      studentId = application.studentId;
      internshipId = application.internshipId;
    } else {
      const existingCert = await Certificate.findById(req.params.id).lean();
      if (existingCert) {
        return res.status(409).json({
          success: false,
          message: 'Certificate has already been issued for this record.',
          data: existingCert,
        });
      }
      throw new AppError('Provide a valid application ID or studentId + internshipId.', 400);
    }
  }

  const alreadyIssued = await Certificate.findOne({ studentId, internshipId }).lean();
  if (alreadyIssued) {
    throw new AppError('A certificate has already been issued for this student & internship.', 409);
  }

  const eligibility = await checkCertificateEligibility({ studentId, internshipId });
  if (!eligibility.eligible) {
    return res.status(400).json({
      success: false,
      message: 'Certificate issuance conditions are not satisfied.',
      reasons: eligibility.reasons,
    });
  }

  const [student, internship] = await Promise.all([
    User.findById(studentId).select('fullName email').lean(),
    Internship.findById(internshipId).select('title domain duration').lean(),
  ]);

  const certificateNumber = await generateCertificateNumber();
  const issueDate = new Date();
  const verificationUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/verify-certificate?id=${certificateNumber}`;

  const { pdfPath } = await generateCertificatePdf({
    certificateNumber,
    studentName: student.fullName,
    internshipTitle: internship.title,
    domain: internship.domain,
    duration: internship.duration,
    startDate: eligibility.application.enrolledAt,
    endDate: eligibility.application.completedAt || issueDate,
    issueDate,
    verificationUrl,
  });

  const certificate = await Certificate.create({
    studentId,
    internshipId,
    certificateNumber,
    recipientNameSnapshot: student.fullName,
    internshipTitleSnapshot: internship.title,
    domainSnapshot: internship.domain,
    durationSnapshot: internship.duration,
    issuingOrganization: 'INTERNIQO',
    startDate: eligibility.application.enrolledAt,
    endDate: eligibility.application.completedAt || issueDate,
    completionDate: eligibility.application.completedAt || issueDate,
    issueDate,
    status: 'Valid',
    approvedBy: req.user._id,
    pdfUrl: `/api/certificates/${certificateNumber}/download`,
    pdfPath,
  });

  await createNotification({
    userId: studentId,
    userEmail: student.email,
    title: 'Certificate Issued!',
    message: `Your INTERNIQO certificate (${certificateNumber}) for "${internship.title}" has been approved and is ready to download.`,
    type: 'certificate',
    sendMail: true,
  });

  await logAudit({
    actorId: req.user._id,
    action: 'CERTIFICATE_ISSUED',
    entityType: 'Certificate',
    entityId: certificate._id,
    ipAddress: req.ip,
    metadata: { certificateNumber, studentId: String(studentId), internshipId: String(internshipId) },
  });

  return res.status(201).json({
    success: true,
    message: 'Certificate approved and generated successfully.',
    data: certificate,
  });
});

export const revokeCertificate = asyncHandler(async (req, res) => {
  const cert = await Certificate.findById(req.params.id);
  if (!cert) throw new AppError('Certificate not found.', 404);
  if (cert.status === 'Revoked') {
    throw new AppError('Certificate is already revoked.', 409);
  }

  cert.status = 'Revoked';
  cert.revokedAt = new Date();
  cert.revocationReason = req.body.reason;
  await cert.save();

  await logAudit({
    actorId: req.user._id,
    action: 'CERTIFICATE_REVOKED',
    entityType: 'Certificate',
    entityId: cert._id,
    ipAddress: req.ip,
    metadata: { certificateNumber: cert.certificateNumber, reason: req.body.reason },
  });

  return res.json({
    success: true,
    message: 'Certificate revoked successfully.',
    data: cert,
  });
});

export const listAuditLogs = asyncHandler(async (req, res) => {
  const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 50));
  const logs = await AuditLog.find()
    .populate('actorId', 'fullName email role')
    .sort({ timestamp: -1 })
    .limit(limit)
    .lean();
  return res.json({ success: true, data: logs });
});

export const listContactMessages = asyncHandler(async (_req, res) => {
  const data = await ContactMessage.find().sort({ createdAt: -1 }).limit(100).lean();
  return res.json({ success: true, data });
});

export const listAdminTasks = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.internshipId && mongoose.Types.ObjectId.isValid(req.query.internshipId)) {
    filter.internshipId = req.query.internshipId;
  }
  const data = await Task.find(filter)
    .populate('internshipId', 'title domain enrollmentStatus')
    .sort({ internshipId: 1, order: 1 })
    .lean();
  return res.json({ success: true, data });
});

export const listAdminApplications = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status && req.query.status !== 'All') filter.status = req.query.status;
  if (req.query.internshipId && mongoose.Types.ObjectId.isValid(req.query.internshipId)) {
    filter.internshipId = req.query.internshipId;
  }

  const apps = await Application.find(filter)
    .populate('studentId', 'fullName email college branch')
    .populate('internshipId', 'title domain duration certificateFee')
    .sort({ enrolledAt: -1 })
    .limit(200)
    .lean();

  const [paidPayments, issuedCerts] = await Promise.all([
    Payment.find({ status: 'Paid', razorpaySignatureVerified: true })
      .select('studentId internshipId razorpayPaymentId verifiedAt amount')
      .lean(),
    Certificate.find()
      .select('studentId internshipId certificateNumber status')
      .lean(),
  ]);

  const paidKey = new Map(
    paidPayments.map((p) => [`${p.studentId}:${p.internshipId}`, p])
  );
  const certKey = new Map(
    issuedCerts.map((c) => [`${c.studentId}:${c.internshipId}`, c])
  );

  const data = apps.map((app) => {
    const key = `${app.studentId?._id || app.studentId}:${app.internshipId?._id || app.internshipId}`;
    const payment = paidKey.get(key) || null;
    const certificate = certKey.get(key) || null;
    return {
      ...app,
      paymentVerified: Boolean(payment),
      payment,
      certificate,
      readyForCertificateApproval:
        app.status === 'Completed' && Boolean(payment) && !certificate,
    };
  });

  return res.json({ success: true, data });
});

export const getAdminAnalytics = asyncHandler(async (req, res) => {
  const days = Math.min(365, Math.max(7, Number(req.query.days) || 90));
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const [
    registrationsRaw,
    enrollmentsByDomain,
    submissionsByStatus,
    paymentsByStatus,
    certificatesRaw,
  ] = await Promise.all([
    User.aggregate([
      { $match: { role: 'student', createdAt: { $gte: since } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Application.aggregate([
      { $match: { enrolledAt: { $gte: since } } },
      {
        $lookup: {
          from: 'internships',
          localField: 'internshipId',
          foreignField: '_id',
          as: 'internship',
        },
      },
      { $unwind: '$internship' },
      { $group: { _id: '$internship.domain', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
    Submission.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Payment.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalInr: { $sum: { $divide: ['$amount', 100] } },
        },
      },
    ]),
    Certificate.aggregate([
      { $match: { issueDate: { $gte: since } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$issueDate' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  return res.json({
    success: true,
    rangeDays: days,
    registrations: registrationsRaw.map((r) => ({ date: r._id, students: r.count })),
    enrollmentsByDomain: enrollmentsByDomain.map((e) => ({ domain: e._id, enrollments: e.count })),
    submissionsByStatus: submissionsByStatus.map((s) => ({ status: s._id, count: s.count })),
    paymentsByStatus: paymentsByStatus.map((p) => ({
      status: p._id,
      count: p.count,
      totalInr: Math.round(p.totalInr),
    })),
    certificates: certificatesRaw.map((c) => ({ date: c._id, issued: c.count })),
  });
});
