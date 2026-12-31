import { Application } from '../models/Application.js';
import { Task } from '../models/Task.js';
import { Submission } from '../models/Submission.js';
import { Internship } from '../models/Internship.js';
import { User } from '../models/User.js';
import { createNotification } from './notificationService.js';
import { logAudit } from './auditService.js';

/**
 * Centralized Internship Completion Engine.
 * An internship can only transition to 'Completed' when:
 * 1. Student has an active enrollment (Application).
 * 2. At least one mandatory task exists for the internship.
 * 3. Every mandatory task has a latest submission with status 'Approved'.
 * 4. There are zero unresolved 'Revision Required' submissions on mandatory tasks.
 */
export async function evaluateAndUpdateCompletion({ studentId, internshipId, actorId = null }) {
  const application = await Application.findOne({ studentId, internshipId });
  if (!application || application.status === 'Withdrawn') {
    return { eligible: false, completed: false, reason: 'Student is not actively enrolled.' };
  }

  if (application.status === 'Completed') {
    return {
      eligible: true,
      completed: true,
      alreadyCompleted: true,
      completedAt: application.completedAt,
    };
  }

  const mandatoryTasks = await Task.find({ internshipId, isMandatory: true })
    .sort({ order: 1 })
    .lean();

  if (mandatoryTasks.length === 0) {
    return {
      eligible: false,
      completed: false,
      reason: 'No mandatory tasks configured for this internship.',
    };
  }

  const taskIds = mandatoryTasks.map((t) => t._id);

  // Fetch all submissions for these mandatory tasks sorted by latest version first
  const submissions = await Submission.find({
    studentId,
    internshipId,
    taskId: { $in: taskIds },
  })
    .sort({ taskId: 1, version: -1 })
    .lean();

  const latestByTask = new Map();
  for (const sub of submissions) {
    const key = String(sub.taskId);
    if (!latestByTask.has(key)) {
      latestByTask.set(key, sub);
    }
  }

  let approvedCount = 0;
  let unresolvedRevisions = 0;
  const pendingTasks = [];

  for (const task of mandatoryTasks) {
    const latest = latestByTask.get(String(task._id));
    if (!latest) {
      pendingTasks.push({ taskId: task._id, title: task.title, status: 'Not Started' });
      continue;
    }
    if (latest.status === 'Approved') {
      approvedCount += 1;
    } else if (latest.status === 'Revision Required') {
      unresolvedRevisions += 1;
      pendingTasks.push({ taskId: task._id, title: task.title, status: latest.status });
    } else {
      pendingTasks.push({ taskId: task._id, title: task.title, status: latest.status });
    }
  }

  const allPassed =
    approvedCount === mandatoryTasks.length && unresolvedRevisions === 0;

  if (!allPassed) {
    return {
      eligible: false,
      completed: false,
      totalMandatory: mandatoryTasks.length,
      approvedCount,
      unresolvedRevisions,
      pendingTasks,
    };
  }

  const completedAt = new Date();
  application.status = 'Completed';
  application.completedAt = completedAt;
  await application.save();

  const [internship, student] = await Promise.all([
    Internship.findById(internshipId).select('title certificateFee').lean(),
    User.findById(studentId).select('email fullName').lean(),
  ]);

  await createNotification({
    userId: studentId,
    userEmail: student?.email,
    title: 'Internship Completed — Certificate Fee Unlocked',
    message: `Congratulations! All mandatory tasks for "${internship?.title}" have been approved. You may now proceed to pay the disclosed certificate fee (₹${application.certificateFeeSnapshot}). Final issuance requires verified payment and admin approval.`,
    type: 'completion',
    sendMail: true,
  });

  await logAudit({
    actorId: actorId || studentId,
    action: 'INTERNSHIP_COMPLETED',
    entityType: 'Application',
    entityId: application._id,
    metadata: {
      studentId: String(studentId),
      internshipId: String(internshipId),
      totalMandatory: mandatoryTasks.length,
    },
  });

  return {
    eligible: true,
    completed: true,
    completedAt,
    totalMandatory: mandatoryTasks.length,
    approvedCount,
  };
}
