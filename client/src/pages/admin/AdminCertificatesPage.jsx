import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Ban, Download, ExternalLink, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  approveCertificateApi,
  fetchAdminApplications,
  fetchAdminCertificates,
  revokeCertificateApi,
} from '../../services/adminService';
import { downloadCertificatePdfApi } from '../../services/studentService';
import { formatDate } from '../../utils/formatters';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { PageLoader } from '../../components/common/Skeletons';
import { EmptyState, ErrorState } from '../../components/common/States';

export function AdminCertificatesPage() {
  const [certificates, setCertificates] = useState([]);
  const [readyApps, setReadyApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [issuingId, setIssuingId] = useState('');
  const [revokeTarget, setRevokeTarget] = useState(null);
  const [revokeReason, setRevokeReason] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [certs, apps] = await Promise.all([
        fetchAdminCertificates(),
        fetchAdminApplications({ status: 'Completed' }),
      ]);
      setCertificates(certs);
      setReadyApps(apps.filter((a) => a.readyForCertificateApproval));
    } catch (err) {
      setError(err.userMessage || 'Unable to load certificates.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleApprove = async (app) => {
    setIssuingId(app._id);
    try {
      const res = await approveCertificateApi(app._id, {
        studentId: app.studentId?._id,
        internshipId: app.internshipId?._id,
      });
      toast.success(`Issued ${res.data.certificateNumber}!`);
      await load();
    } catch (err) {
      toast.error(err.userMessage || 'Could not issue certificate.');
    } finally {
      setIssuingId('');
    }
  };

  const handleRevoke = async () => {
    if (revokeReason.trim().length < 5) {
      toast.error('Revocation reason is required (min 5 characters).');
      return;
    }
    try {
      await revokeCertificateApi(revokeTarget._id, revokeReason.trim());
      toast.success(`Revoked ${revokeTarget.certificateNumber}.`);
      setRevokeTarget(null);
      setRevokeReason('');
      await load();
    } catch (err) {
      toast.error(err.userMessage || 'Revocation failed.');
    }
  };

  if (loading) return <PageLoader />;
  if (error) return <ErrorState description={error} onRetry={load} />;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-navy sm:text-3xl">
          Certificate Approval & Revocation
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Approve eligible students (Completed + Verified Payment) to generate unique QR-enabled
          PDF certificates, or revoke compromised credentials.
        </p>
      </div>

      {/* Pending approval queue */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-navy">
          Ready for Admin Approval ({readyApps.length})
        </h2>
        {readyApps.length === 0 ? (
          <div className="card-surface p-6 text-sm text-ink-muted">
            No students are currently awaiting final certificate approval.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {readyApps.map((app) => (
              <div key={app._id} className="card-surface border-emerald-200 p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Badge variant="success" dot>Completed & Paid</Badge>
                    <h3 className="mt-2 text-base font-bold text-navy">
                      {app.studentId?.fullName}
                    </h3>
                    <p className="text-xs text-ink-muted">{app.internshipId?.title}</p>
                    <p className="mt-1 text-[11px] text-ink-subtle">
                      Completed {formatDate(app.completedAt)}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    disabled={issuingId === app._id}
                    onClick={() => handleApprove(app)}
                  >
                    <Award className="h-4 w-4" />
                    {issuingId === app._id ? 'Generating…' : 'Approve & Issue'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Issued Certificates */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-navy">
          Issued Certificates ({certificates.length})
        </h2>
        {certificates.length === 0 ? (
          <EmptyState icon={Award} title="No certificates issued yet" description="Approved certificates will appear here." />
        ) : (
          <div className="card-surface overflow-x-auto">
            <table className="w-full min-w-[800px] text-left text-sm">
              <thead className="border-b border-slate-100 bg-surface text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                <tr>
                  <th className="px-5 py-3.5">Certificate ID</th>
                  <th className="px-5 py-3.5">Recipient</th>
                  <th className="px-5 py-3.5">Internship</th>
                  <th className="px-5 py-3.5">Issue Date</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {certificates.map((cert) => (
                  <tr key={cert._id} className="hover:bg-surface/60">
                    <td className="px-5 py-4 font-mono text-xs font-bold text-brand-blue">
                      {cert.certificateNumber}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-navy">{cert.recipientNameSnapshot}</p>
                      <p className="text-xs text-ink-muted">{cert.studentId?.email}</p>
                    </td>
                    <td className="px-5 py-4 text-xs font-medium text-ink">
                      {cert.internshipTitleSnapshot}
                    </td>
                    <td className="px-5 py-4 text-xs text-ink-muted">
                      {formatDate(cert.issueDate)}
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant={cert.status === 'Valid' ? 'success' : 'danger'} dot>
                        {cert.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => downloadCertificatePdfApi(cert._id, cert.certificateNumber)}
                        >
                          <Download className="h-3.5 w-3.5" />
                          PDF
                        </Button>
                        <Link
                          to={`/verify-certificate?id=${encodeURIComponent(cert.certificateNumber)}`}
                          className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-navy hover:bg-navy-50"
                        >
                          <ShieldCheck className="h-3.5 w-3.5 text-status-success" />
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                        {cert.status === 'Valid' && (
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => {
                              setRevokeTarget(cert);
                              setRevokeReason('');
                            }}
                          >
                            <Ban className="h-3.5 w-3.5" />
                            Revoke
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Modal
        open={Boolean(revokeTarget)}
        onClose={() => setRevokeTarget(null)}
        title="Revoke Certificate"
        subtitle={revokeTarget ? `${revokeTarget.certificateNumber} — ${revokeTarget.recipientNameSnapshot}` : ''}
      >
        <div className="space-y-4">
          <p className="text-sm text-ink-muted">
            Revocation immediately updates the public verification page to <strong>Revoked</strong>.
            Provide the reason that will be logged and shown on public status checks.
          </p>
          <textarea
            rows={3}
            value={revokeReason}
            onChange={(e) => setRevokeReason(e.target.value)}
            placeholder="e.g., Revoked following post-issuance plagiarism review."
            className="input-field"
          />
          <div className="flex justify-end gap-2.5">
            <Button variant="secondary" onClick={() => setRevokeTarget(null)}>Cancel</Button>
            <Button variant="danger" onClick={handleRevoke}>Confirm Revocation</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
