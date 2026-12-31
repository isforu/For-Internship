import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Briefcase, CheckCircle2, Clock, IndianRupee } from 'lucide-react';
import { fetchStudentInternships } from '../../services/studentService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Badge } from '../../components/common/Badge';
import { PageLoader } from '../../components/common/Skeletons';
import { EmptyState, ErrorState } from '../../components/common/States';

export function StudentInternshipsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchStudentInternships();
      setApplications(data);
    } catch (err) {
      setError(err.userMessage || 'Unable to load your enrolled internships.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <PageLoader />;
  if (error) return <ErrorState description={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy sm:text-3xl">
            My Internships
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Monitor task progress, completion status, and disclosed certificate fees for each track.
          </p>
        </div>
        <Link
          to="/internships"
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand-blue px-4 text-sm font-semibold text-white transition hover:bg-brand-blue-dark"
        >
          Explore More
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {applications.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No enrolled internships"
          description="Browse open internships, review the unpaid & fee disclosure, and enroll to start building projects."
          actionLabel="Explore Internships"
          onAction={() => navigate('/internships')}
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {applications.map((app) => {
            const intern = app.internshipId;
            const completed = app.status === 'Completed';
            return (
              <div key={app._id} className="card-surface flex h-full flex-col p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="navy">{intern?.domain || 'Track'}</Badge>
                  <Badge variant={completed ? 'success' : 'blue'} dot>
                    {app.status}
                  </Badge>
                </div>

                <h2 className="mt-3 text-lg font-bold text-navy">{intern?.title}</h2>

                <div className="mt-3 flex flex-wrap gap-4 text-xs text-ink-muted">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    Enrolled {formatDate(app.enrolledAt)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <IndianRupee className="h-3.5 w-3.5" />
                    Cert. Fee: <strong className="text-navy">{formatCurrency(app.certificateFeeSnapshot)}</strong>
                  </span>
                </div>

                <div className="mt-5">
                  <div className="flex justify-between text-xs font-medium text-ink-muted">
                    <span>
                      Approved Mandatory Tasks: {app.progress?.approvedTasks ?? 0} /{' '}
                      {app.progress?.mandatoryTasks ?? 0}
                    </span>
                    <span className="font-bold text-navy">{app.progress?.percent ?? 0}%</span>
                  </div>
                  <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all ${completed ? 'bg-status-success' : 'bg-brand-blue'}`}
                      style={{ width: `${app.progress?.percent ?? 0}%` }}
                    />
                  </div>
                </div>

                {completed && (
                  <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-900">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-status-success" />
                    <span>Completed on {formatDate(app.completedAt)}. Fee payment unlocked.</span>
                  </div>
                )}

                <div className="mt-5 flex flex-wrap gap-2.5 pt-1">
                  <Link
                    to="/student/tasks"
                    className="inline-flex h-10 flex-1 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-navy transition hover:bg-navy-50"
                  >
                    View Tasks
                  </Link>
                  {completed ? (
                    <Link
                      to="/student/payments"
                      className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand-blue px-4 text-sm font-semibold text-white transition hover:bg-brand-blue-dark"
                    >
                      Pay Cert. Fee
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  ) : (
                    <Link
                      to={`/student/submissions?internshipId=${intern?._id || ''}`}
                      className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-navy px-4 text-sm font-semibold text-white transition hover:bg-navy-800"
                    >
                      Submit Project
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
