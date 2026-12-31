import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  AlertCircle,
  ArrowRight,
  Award,
  Bell,
  Briefcase,
  CheckCircle2,
  Clock,
  ListChecks,
  MessageSquare,
  RotateCcw,
  Send,
} from 'lucide-react';
import { fetchStudentDashboard } from '../../services/studentService';
import { formatDate } from '../../utils/formatters';
import { Badge } from '../../components/common/Badge';
import { PageLoader } from '../../components/common/Skeletons';
import { EmptyState, ErrorState } from '../../components/common/States';

const STATUS_BADGE = {
  Approved: 'success',
  'Revision Required': 'warning',
  Rejected: 'danger',
  Submitted: 'blue',
  'Under Review': 'purple',
  'Not Started': 'neutral',
  Completed: 'success',
  Enrolled: 'blue',
};

export function StudentDashboardPage() {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchStudentDashboard();
      setData(res);
    } catch (err) {
      setError(err.userMessage || 'Unable to load dashboard data from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <PageLoader />;
  if (error) return <ErrorState description={error} onRetry={load} />;

  const stats = data?.stats || {};
  const applications = data?.applications || [];
  const upcomingTasks = data?.upcomingTasks || [];
  const recentSubmissions = data?.recentSubmissions || [];
  const recentFeedback = data?.recentFeedback || [];
  const recentNotifications = data?.recentNotifications || [];

  const statCards = [
    { label: 'Enrolled Internships', value: stats.enrolledInternships ?? 0, icon: Briefcase, tone: 'bg-navy-50 text-navy' },
    { label: 'Active Internships', value: stats.activeInternships ?? 0, icon: Clock, tone: 'bg-blue-50 text-brand-blue' },
    { label: 'Completed Internships', value: stats.completedInternships ?? 0, icon: CheckCircle2, tone: 'bg-emerald-50 text-status-success' },
    { label: 'Pending Tasks', value: stats.pendingTasks ?? 0, icon: ListChecks, tone: 'bg-amber-50 text-amber-700' },
    { label: 'Approved Tasks', value: stats.approvedTasks ?? 0, icon: CheckCircle2, tone: 'bg-emerald-50 text-status-success' },
    { label: 'Revision Requests', value: stats.revisionRequests ?? 0, icon: RotateCcw, tone: 'bg-red-50 text-status-danger' },
    { label: 'Certificates Issued', value: stats.certificatesIssued ?? 0, icon: Award, tone: 'bg-purple-50 text-brand-purple' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner + Profile Completion */}
      <div className="flex flex-col justify-between gap-5 rounded-3xl bg-navy p-6 text-white shadow-card sm:p-8 lg:flex-row lg:items-center">
        <div>
          <span className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-blue-200">
            Welcome Back
          </span>
          <h1 className="mt-3 font-display text-2xl font-extrabold text-white sm:text-3xl">
            Hello, {user?.fullName?.split(' ')[0] || 'Student'}
          </h1>
          <p className="mt-1.5 max-w-xl text-sm text-slate-300">
            Track your active internships, complete mandatory tasks, review admin feedback, and
            monitor certificate eligibility.
          </p>
        </div>

        <div className="w-full max-w-xs rounded-2xl border border-white/15 bg-white/10 p-4">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-blue-200">Profile Completion</span>
            <span className="text-white">{stats.profileCompletion ?? 0}%</span>
          </div>
          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-emerald-400 transition-all duration-300"
              style={{ width: `${stats.profileCompletion ?? 0}%` }}
            />
          </div>
          <Link
            to="/student/profile"
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-200 hover:text-white"
          >
            {stats.profileCompletion < 100 ? 'Complete your profile' : 'View your profile'}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {statCards.map((card) => (
          <div key={card.label} className="card-surface p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-ink-muted">{card.label}</p>
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${card.tone}`}>
                <card.icon className="h-4.5 w-4.5" />
              </span>
            </div>
            <p className="mt-2 font-display text-2xl font-extrabold text-navy sm:text-3xl">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Active Internships & Upcoming Deadlines */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-navy">Active Internships & Progress</h2>
            <Link to="/student/internships" className="text-xs font-semibold text-brand-blue hover:underline">
              View All
            </Link>
          </div>

          {applications.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="No enrolled internships yet"
              description="Explore available technical domains and enroll in your first project-based track."
              actionLabel="Explore Internships"
              onAction={() => navigate('/internships')}
            />
          ) : (
            <div className="space-y-3">
              {applications.slice(0, 4).map((app) => (
                <div key={app._id} className="card-surface p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <Badge variant="navy">{app.internshipId?.domain || 'Track'}</Badge>
                      <h3 className="mt-2 text-base font-bold text-navy">
                        {app.internshipId?.title || 'Internship'}
                      </h3>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        Enrolled {formatDate(app.enrolledAt)} · {app.internshipId?.duration}
                      </p>
                    </div>
                    <Badge variant={STATUS_BADGE[app.status] || 'neutral'} dot>
                      {app.status}
                    </Badge>
                  </div>
                  <div className="mt-4">
                    <div className="flex justify-between text-xs font-medium text-ink-muted">
                      <span>
                        Mandatory Tasks: {app.progress?.approvedTasks ?? 0} /{' '}
                        {app.progress?.mandatoryTasks ?? 0}
                      </span>
                      <span className="font-bold text-navy">{app.progress?.percent ?? 0}%</span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all ${
                          app.status === 'Completed' ? 'bg-status-success' : 'bg-brand-blue'
                        }`}
                        style={{ width: `${app.progress?.percent ?? 0}%` }}
                      />
                    </div>
                  </div>
                  {app.status === 'Completed' && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2 text-xs text-emerald-900">
                      <span className="font-semibold">Certificate payment eligibility unlocked!</span>
                      <Link to="/student/payments" className="font-bold text-brand-blue hover:underline">
                        Pay Certificate Fee →
                      </Link>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Tasks */}
        <div className="space-y-4 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-navy">Upcoming Tasks</h2>
            <Link to="/student/tasks" className="text-xs font-semibold text-brand-blue hover:underline">
              All Tasks
            </Link>
          </div>
          <div className="card-surface divide-y divide-slate-100">
            {upcomingTasks.length === 0 ? (
              <div className="p-6 text-center text-sm text-ink-muted">
                No pending tasks right now.
              </div>
            ) : (
              upcomingTasks.map((task) => (
                <div key={task._id} className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-navy">{task.title}</p>
                      <p className="truncate text-xs text-ink-muted">{task.internshipId?.title}</p>
                    </div>
                    <Badge variant={STATUS_BADGE[task.studentStatus] || 'neutral'}>
                      {task.studentStatus}
                    </Badge>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-ink-subtle">
                    <span>{task.deadline ? `Due ${formatDate(task.deadline)}` : 'Self-paced milestone'}</span>
                    <Link
                      to={`/student/submissions?internshipId=${task.internshipId?._id}&taskId=${task._id}`}
                      className="font-semibold text-brand-blue hover:underline"
                    >
                      Submit →
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Certificate eligibility quick card */}
          <div className="card-surface border-navy-100 bg-navy p-5 text-white">
            <div className="flex items-center gap-2.5">
              <Award className="h-5 w-5 text-blue-200" />
              <h3 className="text-sm font-bold text-white">Certificate Eligibility</h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              {stats.completedInternships > 0
                ? `You have ${stats.completedInternships} completed internship(s). Complete fee payment and await admin approval to download PDF certificates.`
                : 'Complete all mandatory tasks with admin approval to unlock certificate fee payment.'}
            </p>
            <div className="mt-3 flex gap-3 text-xs font-semibold">
              <Link to="/student/payments" className="text-blue-200 hover:text-white">
                Payments →
              </Link>
              <Link to="/student/certificates" className="text-blue-200 hover:text-white">
                Certificates →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Submissions, Admin Feedback & Notifications */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-navy">
              <Send className="h-4 w-4 text-brand-blue" />
              Recent Submissions
            </h2>
            <Link to="/student/submissions" className="text-xs font-semibold text-brand-blue hover:underline">
              History
            </Link>
          </div>
          {recentSubmissions.length === 0 ? (
            <p className="mt-4 text-xs text-ink-muted">No project submissions yet.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {recentSubmissions.map((sub) => (
                <li key={sub._id} className="rounded-xl bg-surface p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-bold text-navy">
                      {sub.taskId?.title || 'Task'} (v{sub.version})
                    </span>
                    <Badge variant={STATUS_BADGE[sub.status] || 'neutral'}>{sub.status}</Badge>
                  </div>
                  <p className="mt-1 text-[11px] text-ink-subtle">{formatDate(sub.submittedAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card-surface p-5">
          <h2 className="flex items-center gap-2 text-base font-bold text-navy">
            <MessageSquare className="h-4 w-4 text-brand-purple" />
            Admin Feedback
          </h2>
          {recentFeedback.length === 0 ? (
            <p className="mt-4 text-xs text-ink-muted">
              Reviewer feedback will appear here after your submissions are evaluated.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {recentFeedback.map((sub) => (
                <li key={sub._id} className="rounded-xl border border-slate-100 bg-surface p-3">
                  <p className="text-xs font-bold text-navy">{sub.taskId?.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                    “{sub.latestReview.feedback}”
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-navy">
              <Bell className="h-4 w-4 text-brand-blue" />
              Notifications
            </h2>
            <Link to="/student/notifications" className="text-xs font-semibold text-brand-blue hover:underline">
              View All
            </Link>
          </div>
          {recentNotifications.length === 0 ? (
            <p className="mt-4 text-xs text-ink-muted">You’re all caught up.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {recentNotifications.map((note) => (
                <li
                  key={note._id}
                  className={`rounded-xl p-3 ${note.isRead ? 'bg-surface' : 'border border-blue-100 bg-blue-50/70'}`}
                >
                  <p className="text-xs font-bold text-navy">{note.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-[11px] text-ink-muted">{note.message}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {stats.revisionRequests > 0 && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <p>
            You have <strong>{stats.revisionRequests}</strong> task(s) requesting revisions. Review
            the admin feedback and resubmit an updated version under{' '}
            <Link to="/student/submissions" className="font-bold underline">
              Submissions
            </Link>
            .
          </p>
        </div>
      )}
    </div>
  );
}
