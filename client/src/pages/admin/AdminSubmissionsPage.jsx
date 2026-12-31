import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  GitBranch,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  fetchAdminSubmissions,
  reviewSubmissionApi,
} from '../../services/adminService';
import { formatDate } from '../../utils/formatters';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { PageLoader } from '../../components/common/Skeletons';
import { EmptyState, ErrorState } from '../../components/common/States';

const STATUS_BADGE = {
  Approved: 'success',
  'Revision Required': 'warning',
  Rejected: 'danger',
  Submitted: 'blue',
  'Under Review': 'purple',
};

const FILTERS = ['All', 'Submitted', 'Under Review', 'Revision Required', 'Approved', 'Rejected'];

export function AdminSubmissionsPage() {
  const [submissions, setSubmissions] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeSub, setActiveSub] = useState(null);
  const [decision, setDecision] = useState('Approved');
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = async (status = statusFilter) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminSubmissions(status !== 'All' ? { status } : {});
      setSubmissions(res.data || []);
    } catch (err) {
      setError(err.userMessage || 'Unable to load submissions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(statusFilter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const openReview = (sub, initialDecision) => {
    setActiveSub(sub);
    setDecision(initialDecision);
    setFeedback('');
  };

  const handleSubmitReview = async () => {
    if (decision !== 'Approved' && feedback.trim().length < 5) {
      toast.error('Please provide actionable feedback (min 5 characters).');
      return;
    }
    setSubmitting(true);
    try {
      const res = await reviewSubmissionApi(activeSub._id, {
        decision,
        feedback: feedback.trim(),
      });
      const completed = res.data?.completion?.completed;
      toast.success(
        completed
          ? 'Approved! Student completed all mandatory tasks — certificate fee unlocked.'
          : `Submission marked as ${decision}.`
      );
      setActiveSub(null);
      await load(statusFilter);
    } catch (err) {
      toast.error(err.userMessage || 'Could not submit review decision.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageLoader />;
  if (error) return <ErrorState description={error} onRetry={() => load(statusFilter)} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-navy sm:text-3xl">
          Submission Reviews
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Evaluate student GitHub repositories and live deployments. Approving all mandatory tasks
          automatically triggers the Internship Completion Engine.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setStatusFilter(f)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              statusFilter === f ? 'bg-navy text-white' : 'border border-slate-200 bg-white text-ink-muted'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {submissions.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          title="No submissions in this queue"
          description="Submitted student projects matching this status will appear here."
        />
      ) : (
        <div className="space-y-4">
          {submissions.map((sub) => (
            <div key={sub._id} className="card-surface p-6">
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-navy-50 px-2 py-0.5 font-mono text-xs font-bold text-navy">
                      v{sub.version}
                    </span>
                    <Badge variant={STATUS_BADGE[sub.status] || 'neutral'} dot>
                      {sub.status}
                    </Badge>
                    <span className="text-xs text-ink-subtle">{formatDate(sub.submittedAt)}</span>
                  </div>

                  <h2 className="text-base font-bold text-navy sm:text-lg">
                    {sub.taskId?.title || 'Task'} ·{' '}
                    <span className="font-medium text-ink-muted">{sub.internshipId?.title}</span>
                  </h2>
                  <p className="text-xs font-medium text-ink">
                    Student: <strong>{sub.studentId?.fullName}</strong> ({sub.studentId?.email})
                  </p>
                  <p className="text-sm leading-relaxed text-ink-muted">{sub.description}</p>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <a
                      href={sub.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-navy hover:bg-navy-50"
                    >
                      <GitBranch className="h-3.5 w-3.5" />
                      Inspect GitHub
                    </a>
                    <a
                      href={sub.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-brand-blue hover:bg-blue-50"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Open Live URL
                    </a>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2 lg:flex-col">
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => openReview(sub, 'Approved')}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => openReview(sub, 'Revision Required')}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Request Revision
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => openReview(sub, 'Rejected')}
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Reject
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(activeSub)}
        onClose={() => setActiveSub(null)}
        title={`Review Decision: ${decision}`}
        subtitle={activeSub ? `${activeSub.studentId?.fullName} — ${activeSub.taskId?.title} (v${activeSub.version})` : ''}
      >
        <div className="space-y-4">
          <div>
            <label className="label-text">Decision</label>
            <select
              value={decision}
              onChange={(e) => setDecision(e.target.value)}
              className="input-field"
            >
              <option value="Approved">Approved</option>
              <option value="Revision Required">Revision Required</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
          <div>
            <label className="label-text">
              Reviewer Feedback {decision === 'Approved' ? '(optional)' : '(required)'}
            </label>
            <textarea
              rows={4}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder={
                decision === 'Approved'
                  ? 'Great structure and deployment!'
                  : 'Explain clearly what needs to be fixed before resubmission.'
              }
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-2.5">
            <Button variant="secondary" onClick={() => setActiveSub(null)}>Cancel</Button>
            <Button
              variant={decision === 'Rejected' ? 'danger' : 'primary'}
              disabled={submitting}
              onClick={handleSubmitReview}
            >
              {submitting ? 'Submitting…' : `Confirm ${decision}`}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
