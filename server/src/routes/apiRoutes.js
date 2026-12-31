import { Router } from 'express';
import { requireAdmin, requireAuth, requireStudent } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { uploadAttachments } from '../middleware/uploadMiddleware.js';
import {
  applyInternship,
  createSubmission,
  getCertificateEligibility,
  getNotifications,
  getStudentCertificates,
  getStudentDashboard,
  getStudentInternships,
  getStudentPayments,
  getStudentSubmissions,
  getStudentTasks,
  getTaskById,
  markAllNotificationsRead,
  markNotificationRead,
} from '../controllers/studentController.js';
import {
  approveAndIssueCertificate,
  createInternship,
  createTask,
  deleteInternship,
  deleteTask,
  getAdminAnalytics,
  getAdminDashboard,
  listAdminApplications,
  listAdminCertificates,
  listAdminInternships,
  listAdminPayments,
  listAdminSubmissions,
  listAdminTasks,
  listAuditLogs,
  listContactMessages,
  listStudents,
  refundPayment,
  reviewSubmission,
  revokeCertificate,
  toggleStudentStatus,
  updateInternship,
  updateTask,
} from '../controllers/adminController.js';
import { createPaymentOrder, verifyPayment } from '../controllers/paymentController.js';
import { downloadCertificate } from '../controllers/certificateController.js';
import {
  applyInternshipSchema,
  createInternshipSchema,
  createTaskSchema,
  updateInternshipSchema,
  updateTaskSchema,
} from '../validators/internshipValidators.js';
import {
  approveCertificateSchema,
  createOrderSchema,
  createSubmissionSchema,
  refundPaymentSchema,
  reviewSubmissionSchema,
  revokeCertificateSchema,
  verifyPaymentSchema,
} from '../validators/workflowValidators.js';

const router = Router();

// --- STUDENT ROUTES ---
router.post(
  '/internships/:id/apply',
  requireAuth,
  requireStudent,
  validateRequest(applyInternshipSchema),
  applyInternship
);
router.get('/student/dashboard', requireAuth, requireStudent, getStudentDashboard);
router.get('/student/internships', requireAuth, requireStudent, getStudentInternships);
router.get('/student/tasks', requireAuth, requireStudent, getStudentTasks);
router.get('/tasks/:id', requireAuth, getTaskById);

router.post(
  '/submissions',
  requireAuth,
  requireStudent,
  uploadAttachments.array('attachments', 3),
  validateRequest(createSubmissionSchema),
  createSubmission
);
router.get('/student/submissions', requireAuth, requireStudent, getStudentSubmissions);

router.post(
  '/payments/create-order',
  requireAuth,
  requireStudent,
  validateRequest(createOrderSchema),
  createPaymentOrder
);
router.post(
  '/payments/verify',
  requireAuth,
  requireStudent,
  validateRequest(verifyPaymentSchema),
  verifyPayment
);
router.get('/student/payments', requireAuth, requireStudent, getStudentPayments);

router.get('/student/certificates', requireAuth, requireStudent, getStudentCertificates);
router.get(
  '/student/certificates/eligibility/:internshipId',
  requireAuth,
  requireStudent,
  getCertificateEligibility
);
router.get('/certificates/:id/download', requireAuth, downloadCertificate);

router.get('/notifications', requireAuth, getNotifications);
router.patch('/notifications/read-all', requireAuth, markAllNotificationsRead);
router.patch('/notifications/:id/read', requireAuth, markNotificationRead);

// --- ADMIN ROUTES (strictly guarded on backend) ---
router.use('/admin', requireAuth, requireAdmin);

router.get('/admin/dashboard', getAdminDashboard);
router.get('/admin/analytics', getAdminAnalytics);
router.get('/admin/students', listStudents);
router.patch('/admin/students/:id/status', toggleStudentStatus);
router.get('/admin/applications', listAdminApplications);

router.get('/admin/internships', listAdminInternships);
router.post('/admin/internships', validateRequest(createInternshipSchema), createInternship);
router.put('/admin/internships/:id', validateRequest(updateInternshipSchema), updateInternship);
router.delete('/admin/internships/:id', deleteInternship);

router.get('/admin/tasks', listAdminTasks);
router.post('/admin/tasks', validateRequest(createTaskSchema), createTask);
router.put('/admin/tasks/:id', validateRequest(updateTaskSchema), updateTask);
router.delete('/admin/tasks/:id', deleteTask);

router.get('/admin/submissions', listAdminSubmissions);
router.post(
  '/admin/submissions/:id/review',
  validateRequest(reviewSubmissionSchema),
  reviewSubmission
);

router.get('/admin/payments', listAdminPayments);
router.post('/admin/payments/:id/refund', validateRequest(refundPaymentSchema), refundPayment);

router.get('/admin/certificates', listAdminCertificates);
router.post(
  '/admin/certificates/:id/approve',
  validateRequest(approveCertificateSchema),
  approveAndIssueCertificate
);
router.post(
  '/admin/certificates/:id/revoke',
  validateRequest(revokeCertificateSchema),
  revokeCertificate
);

router.get('/admin/audit-logs', listAuditLogs);
router.get('/admin/contact-messages', listContactMessages);

export default router;
