import { useEffect, useState } from 'react';
import { Award, FileSpreadsheet } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  approveCertificateApi,
  fetchAdminApplications,
} from '../../services/adminService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { PageLoader } from '../../components/common/Skeletons';
import { EmptyState, ErrorState } from '../../components/common/States';

const STATUS_FILTERS = ['All', 'Enrolled', 'Completed', 'Withdrawn'];

export function AdminApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [issuingId, setIssuingId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async (status = statusFilter) => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminApplications(status !== 'All' ? { status } : {});
      setApplications(data);
    } catch (err) {
      setError(err.userMessage || 'Unable to load applications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(statusFilter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const handleIssue = async (app) => {
    setIssuingId(app._id);
    try {
      const res = await approveCertificateApi(app._id, {
        studentId: app.studentId?._id,
        internshipId: app.internshipId?._id,
      });
      toast.success(`Certificate ${res.data.certificateNumber} generated & issued!`);
      await load(statusFilter);
    } catch (err) {
      toast.error(err.userMessage || 'Certificate issuance conditions are not met.');
    } finally {
      setIssuingId('');
    }
  };

  if (loading) return <PageLoader />;
  if (error) return <ErrorState description={error} onRetry={() => load(statusFilter)} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy sm:text-3xl">
            Applications & Enrollments
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Monitor student progress, verified fee payments, and approve ready certificates.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                statusFilter === s ? 'bg-navy text-white' : 'border border-slate-200 bg-white text-ink-muted'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {applications.length === 0 ? (
        <EmptyState icon={FileSpreadsheet} title="No applications found" description="Enrollments will appear here once students apply." />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-slate-100 bg-surface text-xs font-semibold uppercase tracking-wider text-ink-subtle">
              <tr>
                <th className="px-5 py-3.5">Student</th>
                <th className="px-5 py-3.5">Internship</th>
                <th className="px-5 py-3.5">Fee Snapshot</th>
                <th className="px-5 py-3.5">Enrollment</th>
                <th className="px-5 py-3.5">Payment</th>
                <th className="px-5 py-3.5 text-right">Certificate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {applications.map((app) => (
                <tr key={app._id} className="hover:bg-surface/60">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-navy">{app.studentId?.fullName}</p>
                    <p className="text-xs text-ink-muted">{app.studentId?.email}</p>
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-medium text-ink">{app.internshipId?.title}</p>
                    <p className="text-xs text-ink-subtle">Enrolled {formatDate(app.enrolledAt)}</p>
                  </td>
                  <td className="px-5 py-4 font-semibold text-navy">
                    {formatCurrency(app.certificateFeeSnapshot)}
                  </td>
                  <td className="px-5 py-4">
                    <Badge variant={app.status === 'Completed' ? 'success' : app.status === 'Enrolled' ? 'blue' : 'neutral'} dot>
                      {app.status}
                    </Badge>
                  </td>
                  <td className="px-5 py-4">
                    <Badge variant={app.paymentVerified ? 'success' : 'neutral'}>
                      {app.paymentVerified ? 'Verified Paid' : 'Unpaid'}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 text-right">
                    {app.certificate ? (
                      <Badge variant={app.certificate.status === 'Valid' ? 'success' : 'danger'}>
                        {app.certificate.certificateNumber} ({app.certificate.status})
                      </Badge>
                    ) : app.readyForCertificateApproval ? (
                      <Button
                        size="sm"
                        disabled={issuingId === app._id}
                        onClick={() => handleIssue(app)}
                      >
                        <Award className="h-3.5 w-3.5" />
                        {issuingId === app._id ? 'Issuing…' : 'Approve & Issue'}
                      </Button>
                    ) : (
                      <span className="text-xs text-ink-subtle">Not Ready</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
