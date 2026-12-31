import mongoose from 'mongoose';
import { Internship } from '../models/Internship.js';
import { Application } from '../models/Application.js';
import { Task } from '../models/Task.js';
import { Submission } from '../models/Submission.js';
import { Review } from '../models/Review.js';
import { Payment } from '../models/Payment.js';
import { Certificate } from '../models/Certificate.js';
import { Notification } from '../models/SystemModels.js';
import { AppError, asyncHandler } from '../middleware/errorMiddleware.js';
import { createNotification } from '../services/notificationService.js';
import { logAudit } from '../services/auditService.js';
import { checkCertificateEligibility } from '../services/certificateService.js';

export const applyInternship = asyncHandler(async (req, res) => {
  const internshipId = req.params.id;
  if (!mongoose.Types.ObjectId.isValid(internshipId)) {
    throw new AppError('Invalid internship ID.', 400);
  }

  const internship = await Internship.findById(internshipId);
  if (!internship || !internship.isPublished) {
    throw new AppError('Internship not found.', 404);
  }

  if (internship.enrollmentStatus !== 'Open') {
    throw new AppError('Enrollment for this internship is currently closed.', 400);
  }

  const existing = await Application.findOne({
    studentId: req.user._id,
    internshipId: internship._id,
  });
  if (existing) {
    throw new AppError('You are already enrolled in this internship.', 409);
  }

  const application = await Application.create({
    studentId: req.user._id,
    internshipId: internship._id,
    status: 'Enrolled',
    enrolledAt: new Date(),
    certificateFeeSnapshot: internship.certificateFee,
    termsAcceptedAt: new Date(),
  });

  await createNotification({
    userId: req.user._id,
    userEmail: req.user.email,
    title: `Enrolled in ${internship.title}`,
    message: `Enrollment confirmed. Participation is unpaid. Disclosed certificate fee (₹${internship.certificateFee}) applies only after all mandatory tasks are approved.`,
    type: 'enrollment',
    sendMail: true,
  });

  await logAudit({
    actorId: req.user._id,
    action: 'INTERNSHIP_ENROLLED',
    entityType: 'Application',
    entityId: application._id,
    ipAddress: req.ip,
    metadata: { internshipId: String(internship._id), feeSnapshot: internship.certificateFee },
  });

  return res.status(201).json({
    success: true,
    message: 'Successfully enrolled in internship.',
    data: application,
  });
});

export const getStudentInternships = asyncHandler(async (req, res) => {
  const applications = await Application.find({ studentId: req.user._id })
    .populate('internshipId', 'title slug domain duration difficulty certificateFee enrollmentStatus')
    .sort({ enrolledAt: -1 })
    .lean();

  const data = await Promise.all(
    applications.map(async (app) => {
      const internshipId = app.internshipId?._id;
      if (!internshipId) return app;
      const [mandatoryTasks, approvedSubmissions] = await Promise.all([
        Task.countDocuments({ internshipId, isMandatory: true }),
        Submission.distinct('taskId', {
          studentId: req.user._id,
          internshipId,
          status: 'Approved',
        }),
      ]);
      return {
        ...app,
        progress: {
          mandatoryTasks,
          approvedTasks: approvedSubmissions.length,
          percent:
            mandatoryTasks > 0
              ? Math.min(100, Math.round((approvedSubmissions.length / mandatoryTasks) * 100))
              : 0,
        },
      };
    })
  );

  return res.json({ success: true, data });
});

export const getStudentDashboard = asyncHandler(async (req, res) => {
  const studentId = req.user._id;
  const [applicationsRaw, submissions, certificates, unreadNotifications, recentNotifications] =
    await Promise.all([
      Application.find({ studentId })
        .populate('internshipId', 'title slug domain duration difficulty certificateFee')
        .sort({ enrolledAt: -1 })
        .lean(),
      Submission.find({ studentId })
        .populate('internshipId', 'title slug domain')
        .populate('taskId', 'title order isMandatory deadline')
        .sort({ submittedAt: -1 })
        .lean(),
      Certificate.countDocuments({ studentId, status: 'Valid' }),
      Notification.countDocuments({ userId: studentId, isRead: false }),
      Notification.find({ userId: studentId }).sort({ createdAt: -1 }).limit(5).lean(),
    ]);

  const enrolledInternshipIds = applicationsRaw.map((a) => a.internshipId?._id).filter(Boolean);
  const allTasks = await Task.find({ internshipId: { $in: enrolledInternshipIds } })
    .populate('internshipId', 'title slug domain')
    .sort({ deadline: 1, order: 1 })
    .lean();

  const reviews = await Review.find({
    submissionId: { $in: submissions.map((s) => s._id) },
  })
    .sort({ reviewedAt: -1 })
    .lean();

  const reviewBySub = new Map();
  for (const rev of reviews) {
    const key = String(rev.submissionId);
    if (!reviewBySub.has(key)) reviewBySub.set(key, rev);
  }

  const latestByTask = new Map();
  for (const sub of submissions) {
    const key = String(sub.taskId?._id || sub.taskId);
    if (!latestByTask.has(key)) {
      latestByTask.set(key, { ...sub, latestReview: reviewBySub.get(String(sub._id)) || null });
    }
  }

  const applications = applicationsRaw.map((app) => {
    const intId = String(app.internshipId?._id || '');
    const mandatory = allTasks.filter(
      (t) => String(t.internshipId?._id || t.internshipId) === intId && t.isMandatory
    );
    const approvedForInt = mandatory.filter(
      (t) => latestByTask.get(String(t._id))?.status === 'Approved'
    ).length;
    return {
      ...app,
      progress: {
        mandatoryTasks: mandatory.length,
        approvedTasks: approvedForInt,
        percent:
          mandatory.length > 0 ? Math.min(100, Math.round((approvedForInt / mandatory.length) * 100)) : 0,
      },
    };
  });

  const latestValues = Array.from(latestByTask.values());
  const approvedTasks = latestValues.filter((s) => s.status === 'Approved').length;
  const revisionRequests = latestValues.filter((s) => s.status === 'Revision Required').length;

  const upcomingTasks = allTasks
    .filter((t) => latestByTask.get(String(t._id))?.status !== 'Approved')
    .slice(0, 5)
    .map((t) => ({
      ...t,
      studentStatus: latestByTask.get(String(t._id))?.status || 'Not Started',
    }));

  const recentSubmissions = submissions.slice(0, 5).map((sub) => ({
    ...sub,
    latestReview: reviewBySub.get(String(sub._id)) || null,
  }));

  const recentFeedback = recentSubmissions
    .filter((s) => s.latestReview && s.latestReview.feedback)
    .slice(0, 4);

  const profileFields = [
    req.user.fullName,
    req.user.email,
    req.user.phone,
    req.user.college,
    req.user.branch,
    req.user.graduationYear,
    req.user.skills?.length > 0,
    req.user.githubProfile,
    req.user.linkedinProfile,
    req.user.portfolioUrl,
  ];
  const profileCompletion = Math.round(
    (profileFields.filter(Boolean).length / profileFields.length) * 100
  );

  return res.json({
    success: true,
    stats: {
      enrolledInternships: applications.length,
      activeInternships: applications.filter((a) => a.status === 'Enrolled').length,
      completedInternships: applications.filter((a) => a.status === 'Completed').length,
      pendingTasks: Math.max(0, allTasks.length - approvedTasks),
      approvedTasks,
      revisionRequests,
      certificatesIssued: certificates,
      unreadNotifications,
      profileCompletion,
    },
    applications,
    upcomingTasks,
    recentSubmissions,
    recentFeedback,
    recentNotifications,
  });
});

export const getStudentTasks = asyncHandler(async (req, res) => {
  const applications = await Application.find({
    studentId: req.user._id,
    status: { $ne: 'Withdrawn' },
  })
    .select('internshipId')
    .lean();

  const internshipIds = applications.map((a) => a.internshipId);
  const tasks = await Task.find({ internshipId: { $in: internshipIds } })
    .populate('internshipId', 'title slug domain')
    .sort({ internshipId: 1, order: 1 })
    .lean();

  const submissions = await Submission.find({
    studentId: req.user._id,
    taskId: { $in: tasks.map((t) => t._id) },
  })
    .sort({ version: -1 })
    .lean();

  const latestByTask = new Map();
  for (const sub of submissions) {
    const key = String(sub.taskId);
    if (!latestByTask.has(key)) latestByTask.set(key, sub);
  }

  const data = tasks.map((task) => ({
    ...task,
    latestSubmission: latestByTask.get(String(task._id)) || null,
    studentStatus: latestByTask.get(String(task._id))?.status || 'Not Started',
  }));

  return res.json({ success: true, data });
});

export const getTaskById = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new AppError('Invalid task ID.', 400);
  }

  const task = await Task.findById(req.params.id)
    .populate('internshipId', 'title slug domain enrollmentStatus')
    .lean();

  if (!task) {
    throw new AppError('Task not found.', 404);
  }

  // Students must be enrolled to access full task instructions
  if (req.user.role === 'student') {
    const enrolled = await Application.exists({
      studentId: req.user._id,
      internshipId: task.internshipId._id,
    });
    if (!enrolled) {
      throw new AppError('Enroll in this internship to access task details.', 403);
    }
  }

  return res.json({ success: true, data: task });
});

export const createSubmission = asyncHandler(async (req, res) => {
  const { internshipId, taskId, githubUrl, liveUrl, description, technologies } = req.body;

  if (!mongoose.Types.ObjectId.isValid(internshipId) || !mongoose.Types.ObjectId.isValid(taskId)) {
    throw new AppError('Invalid internshipId or taskId.', 400);
  }

  const application = await Application.findOne({
    studentId: req.user._id,
    internshipId,
    status: { $ne: 'Withdrawn' },
  });
  if (!application) {
    throw new AppError('You must be actively enrolled in this internship to submit work.', 403);
  }

  const task = await Task.findOne({ _id: taskId, internshipId });
  if (!task) {
    throw new AppError('Task does not belong to this internship.', 404);
  }

  const lastSubmission = await Submission.findOne({
    studentId: req.user._id,
    taskId,
  })
    .sort({ version: -1 })
    .lean();

  if (lastSubmission && lastSubmission.status === 'Approved') {
    throw new AppError('This task is already approved and cannot be resubmitted.', 409);
  }

  const version = lastSubmission ? lastSubmission.version + 1 : 1;
  const attachments = (req.files || []).map((file) => ({
    url: `/uploads/${file.filename}`,
    filename: file.originalname,
    mimeType: file.mimetype,
    size: file.size,
  }));

  const submission = await Submission.create({
    studentId: req.user._id,
    internshipId,
    taskId,
    githubUrl,
    liveUrl,
    description,
    technologies,
    attachments,
    version,
    status: 'Submitted',
    submittedAt: new Date(),
  });

  await createNotification({
    userId: req.user._id,
    title: `Submission Received (v${version})`,
    message: `Your submission for "${task.title}" has been recorded and queued for admin review.`,
    type: 'submission',
  });

  await logAudit({
    actorId: req.user._id,
    action: version > 1 ? 'SUBMISSION_RESUBMITTED' : 'SUBMISSION_CREATED',
    entityType: 'Submission',
    entityId: submission._id,
    ipAddress: req.ip,
    metadata: { taskId: String(taskId), version },
  });

  return res.status(201).json({
    success: true,
    message: `Project submission v${version} submitted successfully.`,
    data: submission,
  });
});

export const getStudentSubmissions = asyncHandler(async (req, res) => {
  const submissions = await Submission.find({ studentId: req.user._id })
    .populate('internshipId', 'title slug domain')
    .populate('taskId', 'title order isMandatory deadline')
    .sort({ submittedAt: -1 })
    .lean();

  const reviews = await Review.find({
    submissionId: { $in: submissions.map((s) => s._id) },
  })
    .sort({ reviewedAt: -1 })
    .lean();

  const reviewBySub = new Map();
  for (const rev of reviews) {
    const key = String(rev.submissionId);
    if (!reviewBySub.has(key)) reviewBySub.set(key, rev);
  }

  return res.json({
    success: true,
    data: submissions.map((sub) => ({
      ...sub,
      latestReview: reviewBySub.get(String(sub._id)) || null,
    })),
  });
});

export const getStudentPayments = asyncHandler(async (req, res) => {
  const payments = await Payment.find({ studentId: req.user._id })
    .populate('internshipId', 'title slug domain certificateFee')
    .sort({ createdAt: -1 })
    .lean();

  return res.json({ success: true, data: payments });
});

export const getStudentCertificates = asyncHandler(async (req, res) => {
  const certificates = await Certificate.find({ studentId: req.user._id })
    .populate('internshipId', 'title slug domain duration')
    .sort({ issueDate: -1 })
    .lean();

  return res.json({ success: true, data: certificates });
});

export const getCertificateEligibility = asyncHandler(async (req, res) => {
  const { internshipId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(internshipId)) {
    throw new AppError('Invalid internship ID.', 400);
  }

  const [eligibility, existingCert] = await Promise.all([
    checkCertificateEligibility({ studentId: req.user._id, internshipId }),
    Certificate.findOne({ studentId: req.user._id, internshipId })
      .select('certificateNumber status issueDate')
      .lean(),
  ]);

  const adminApproved = Boolean(existingCert);

  return res.json({
    success: true,
    eligibleForAdminApproval: eligibility.eligible && !adminApproved,
    reasons: eligibility.reasons,
    gates: {
      ...eligibility.gates,
      adminApproved,
    },
    certificate: existingCert || null,
  });
});

export const getNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  return res.json({
    success: true,
    data: notifications,
    unreadCount: notifications.filter((n) => !n.isRead).length,
  });
});

export const markNotificationRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { isRead: true },
    { new: true }
  );

  if (!notification) {
    throw new AppError('Notification not found.', 404);
  }

  return res.json({ success: true, data: notification });
});

export const markAllNotificationsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ userId: req.user._id, isRead: false }, { isRead: true });
  return res.json({ success: true, message: 'All notifications marked as read.' });
});
