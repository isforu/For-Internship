import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Circle,
  CreditCard,
  Download,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  downloadCertificatePdfApi,
  fetchCertificateEligibilityApi,
  fetchStudentCertificates,
  fetchStudentInternships,
} from '../../services/studentService';
import { formatDate } from '../../utils/formatters';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { PageLoader } from '../../components/common/Skeletons';
import { EmptyState, ErrorState } from '../../components/common/States';

function GateRow({ passed, label }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      {passed ? (
        <CheckCircle2 className="h-4 w-4 shrink-0 text-status-success" />
      ) : (
        <Circle className="h-4 w-4 shrink-0 text-slate-300" />
      )}
      <span className={passed ? 'font-semibold text-navy' : 'text-ink-muted'}>{label}</span>
    </div>
  );
}

export function StudentCertificatesPage() {
  const navigate = useNavigate();
  const [certificates, setCertificates] = useState([]);
  const [trackStatuses, setTrackStatuses] = useState([]);
  const [downloadingId, setDownloadingId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [certs, apps] = await Promise.all([
        fetchStudentCertificates(),
        fetchStudentInternships(),
      ]);
      setCertificates(certs);

      const eligibilityResults = await Promise.all(
        apps
          .filter((a) => a.internshipId?._id)
          .map(async (app) => {
            try {
              const el = await fetchCertificateEligibilityApi(app.internshipId._id);
              return { app, eligibility: el };
            } catch {
              return { app, eligibility: null };
            }
          })
      );
      setTrackStatuses(eligibilityResults);
    } catch (err) {
      setError(err.userMessage || 'Unable to load certificates.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDownload = async (cert) => {
    setDownloadingId(cert._id);
    try {
      await downloadCertificatePdfApi(cert._id, cert.certificateNumber);
      toast.success(`Downloaded ${cert.certificateNumber}.pdf`);
    } catch (err) {
      toast.error(err.userMessage || err.message || 'Unable to download certificate PDF.');
    } finally {
      setDownloadingId('');
    }
  };

  if (loading) return <PageLoader />;
  if (error) return <ErrorState description={error} onRetry={load} />;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-navy sm:text-3xl">
          My Certificates
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Track the 4 mandatory issuance gates and download your QR-enabled A4 PDF certificates.
        </p>
      </div>

      {/* Live 4-Gate Eligibility Tracker */}
      {trackStatuses.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-navy">Issuance Eligibility Tracker</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {trackStatuses.map(({ app, eligibility }) => {
              const gates = eligibility?.gates || {};
              const readyForPayment = gates.internshipCompleted && gates.allMandatoryApproved && !gates.paymentVerified;
              return (
                <div key={app._id} className="card-surface p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Badge variant="navy">{app.internshipId?.domain}</Badge>
                      <h3 className="mt-2 text-base font-bold text-navy">
                        {app.internshipId?.title}
                      </h3>
                    </div>
                    {gates.adminApproved ? (
                      <Badge variant="success" dot>Issued</Badge>
                    ) : eligibility?.eligibleForAdminApproval ? (
                      <Badge variant="blue" dot>Awaiting Admin Approval</Badge>
                    ) : readyForPayment ? (
                      <Badge variant="warning" dot>Payment Pending</Badge>
                    ) : (
                      <Badge variant="neutral">In Progress</Badge>
                    )}
                  </div>

                  <div className="mt-4 space-y-2 rounded-xl bg-surface p-3.5">
                    <GateRow passed={Boolean(gates.allMandatoryApproved)} label="1. All mandatory tasks approved (0 pending revisions)" />
                    <GateRow passed={Boolean(gates.internshipCompleted)} label="2. Internship marked Completed by backend engine" />
                    <GateRow passed={Boolean(gates.paymentVerified)} label="3. Disclosed certificate fee verified via Razorpay" />
                    <GateRow passed={Boolean(gates.adminApproved)} label="4. Final authorized administrator approval" />
                  </div>

                  {readyForPayment && (
                    <Link
                      to="/student/payments"
                      className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand-blue px-4 text-xs font-semibold text-white hover:bg-brand-blue-dark"
                    >
                      <CreditCard className="h-3.5 w-3.5" />
                      Proceed to Certificate Fee Payment
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Issued Certificates */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-navy">Issued Certificates</h2>
        {certificates.length === 0 ? (
          <EmptyState
            icon={Award}
            title="No certificates issued yet"
            description="Once all 4 gates above turn green, your official PDF certificate will appear here for download."
            actionLabel="View My Internships"
            onAction={() => navigate('/student/internships')}
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {certificates.map((cert) => {
              const valid = cert.status === 'Valid';
              return (
                <div key={cert._id} className="card-surface flex flex-col p-6">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-white">
                      <Award className="h-6 w-6" />
                    </div>
                    <Badge variant={valid ? 'success' : 'danger'} dot>
                      {cert.status}
                    </Badge>
                  </div>

                  <h2 className="mt-4 text-lg font-bold text-navy">
                    {cert.internshipTitleSnapshot}
                  </h2>
                  <p className="mt-1 font-mono text-xs font-bold text-brand-blue">
                    {cert.certificateNumber}
                  </p>

                  <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-surface p-3.5 text-xs">
                    <div>
                      <dt className="text-ink-subtle">Issue Date</dt>
                      <dd className="mt-0.5 font-semibold text-navy">{formatDate(cert.issueDate)}</dd>
                    </div>
                    <div>
                      <dt className="text-ink-subtle">Duration</dt>
                      <dd className="mt-0.5 font-semibold text-navy">{cert.durationSnapshot || '—'}</dd>
                    </div>
                  </dl>

                  {!valid && cert.revocationReason && (
                    <p className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-900">
                      <strong>Revoked:</strong> {cert.revocationReason}
                    </p>
                  )}

                  <div className="mt-5 flex flex-wrap gap-2.5">
                    <Button
                      className="flex-1"
                      disabled={!valid || downloadingId === cert._id}
                      onClick={() => handleDownload(cert)}
                    >
                      <Download className="h-4 w-4" />
                      {downloadingId === cert._id ? 'Preparing…' : 'Download PDF'}
                    </Button>
                    <Link
                      to={`/verify-certificate?id=${encodeURIComponent(cert.certificateNumber)}`}
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-navy hover:bg-navy-50"
                    >
                      <ShieldCheck className="h-4 w-4 text-status-success" />
                      Verify
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
