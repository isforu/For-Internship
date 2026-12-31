import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, CheckCircle2, ExternalLink, ListChecks, Send } from 'lucide-react';
import { fetchStudentTasks } from '../../services/studentService';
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
};

const FILTERS = ['All', 'Not Started', 'Submitted', 'Revision Required', 'Approved', 'Rejected'];

export function StudentTasksPage() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchStudentTasks();
      setTasks(data);
    } catch (err) {
      setError(err.userMessage || 'Unable to load assigned tasks.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    if (filter === 'All') return tasks;
    return tasks.filter((t) => t.studentStatus === filter);
  }, [tasks, filter]);

  if (loading) return <PageLoader />;
  if (error) return <ErrorState description={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-navy sm:text-3xl">My Tasks</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Complete each assigned task, deploy your project, and submit your GitHub & live URLs.
        </p>
      </div>

      {/* Status filter pills */}
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              filter === f
                ? 'bg-navy text-white shadow-sm'
                : 'border border-slate-200 bg-white text-ink-muted hover:text-navy'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={ListChecks}
          title={tasks.length === 0 ? 'No tasks assigned yet' : 'No tasks match this filter'}
          description={
            tasks.length === 0
              ? 'Enroll in an internship to unlock its structured project specifications.'
              : 'Select another status tab to inspect your tasks.'
          }
          actionLabel={tasks.length === 0 ? 'Explore Internships' : 'Show All Tasks'}
          onAction={() => (tasks.length === 0 ? navigate('/internships') : setFilter('All'))}
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((task) => {
            const approved = task.studentStatus === 'Approved';
            return (
              <div key={task._id} className="card-surface p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex h-6 items-center rounded-md bg-navy px-2 text-[11px] font-bold text-white">
                        Task {String(task.order).padStart(2, '0')}
                      </span>
                      <Badge variant="navy">{task.internshipId?.domain || 'Track'}</Badge>
                      <Badge variant={task.isMandatory ? 'blue' : 'neutral'}>
                        {task.isMandatory ? 'Mandatory' : 'Optional'}
                      </Badge>
                      <Badge variant={STATUS_BADGE[task.studentStatus] || 'neutral'} dot>
                        {task.studentStatus}
                      </Badge>
                    </div>
                    <h2 className="text-lg font-bold text-navy">{task.title}</h2>
                    <p className="text-xs font-medium text-ink-subtle">
                      {task.internshipId?.title}
                    </p>
                    <p className="pt-1 text-sm leading-relaxed text-ink-muted">{task.description}</p>
                    {task.instructions && (
                      <div className="mt-2 rounded-xl border border-slate-100 bg-surface p-3 text-xs leading-relaxed text-ink">
                        <strong className="text-navy">Instructions:</strong> {task.instructions}
                      </div>
                    )}
                    <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-ink-subtle">
                      {task.deadline && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          Deadline: {formatDate(task.deadline)}
                        </span>
                      )}
                      {task.estimatedTime && <span>Suggested pace: {task.estimatedTime}</span>}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col gap-2 sm:items-end">
                    {approved ? (
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-4 py-2 text-xs font-bold text-status-success">
                        <CheckCircle2 className="h-4 w-4" />
                        Approved (v{task.latestSubmission?.version})
                      </span>
                    ) : (
                      <Link
                        to={`/student/submissions?internshipId=${task.internshipId?._id || ''}&taskId=${task._id}`}
                        className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-brand-blue px-4 text-sm font-semibold text-white transition hover:bg-brand-blue-dark"
                      >
                        <Send className="h-4 w-4" />
                        {task.latestSubmission ? 'Resubmit Project' : 'Submit Project'}
                      </Link>
                    )}

                    {task.latestSubmission?.liveUrl && (
                      <a
                        href={task.latestSubmission.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-brand-blue hover:underline"
                      >
                        Latest Live Demo
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
