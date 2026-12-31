import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Lock,
  Search,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { verifyCertificate } from '../../services/publicService';
import { formatDate } from '../../utils/formatters';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { DemoBanner } from '../../components/common/States';

const SAMPLE_IDS = [
  { id: 'INTQ-2026-000001', label: 'Valid Sample' },
  { id: 'INTQ-2026-000099', label: 'Revoked Sample' },
  { id: 'INTQ-2026-999999', label: 'Invalid Test' },
];

export function CertificateVerificationPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialId = searchParams.get('id') || '';

  const [certificateId, setCertificateId] = useState(initialId);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const runVerification = async (rawId) => {
    const cleaned = (rawId || '').trim().toUpperCase();
    if (!cleaned) {
      setErrorMsg('Please enter a certificate ID (e.g., INTQ-2026-000001).');
      setResult(null);
      return;
    }
    setErrorMsg('');
    setLoading(true);
    setSearchParams({ id: cleaned }, { replace: true });
    try {
      const data = await verifyCertificate(cleaned);
      setResult(data);
    } catch {
      setErrorMsg('Unable to complete verification right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialId) {
      runVerification(initialId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    runVerification(certificateId);
  };

  return (
    <div className="min-h-screen bg-surface pb-20">
      {/* Header */}
      <section className="border-b border-slate-200/80 bg-white py-14 sm:py-16">
        <div className="container-app max-w-3xl text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-navy text-white shadow-sm">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h1 className="mt-5 font-display text-3xl font-extrabold text-navy sm:text-4xl">
            Certificate Verification
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
            Enter a unique INTERNIQO certificate number to instantly confirm its authenticity and
            issuance status.
          </p>

          {/* Search box */}
          <form onSubmit={handleSubmit} className="mt-8">
            <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-surface p-2.5 shadow-card sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-ink-subtle" />
                <input
                  type="text"
                  value={certificateId}
                  onChange={(e) => setCertificateId(e.target.value)}
                  placeholder="Enter Certificate ID (e.g., INTQ-2026-000001)"
                  aria-label="Certificate ID"
                  className="h-12 w-full rounded-xl border border-transparent bg-white pl-10 pr-4 font-mono text-sm uppercase text-navy placeholder:font-sans placeholder:normal-case placeholder:text-ink-subtle focus:border-brand-blue focus:outline-none focus:ring-4 focus:ring-brand-blue/10"
                />
              </div>
              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={loading}
                className="shrink-0 sm:px-8"
              >
                {loading ? 'Verifying…' : 'Verify Certificate'}
              </Button>
            </div>
            {errorMsg && (
              <p className="mt-2.5 text-left text-xs font-medium text-status-danger">{errorMsg}</p>
            )}
          </form>

          {/* Sample test IDs */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-ink-muted">
            <span className="font-medium">Try demo IDs:</span>
            {SAMPLE_IDS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => {
                  setCertificateId(sample.id);
                  runVerification(sample.id);
                }}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-navy transition hover:border-brand-blue hover:bg-blue-50"
              >
                {sample.id}{' '}
                <span className="font-sans text-ink-subtle">({sample.label})</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Result area */}
      <section className="container-app mt-10 max-w-3xl space-y-5">
        {result?.source === 'demo' && (
          <DemoBanner visible context="certificate registry lookups" />
        )}

        {/* VALID RESULT */}
        {result?.found && result.status === 'Valid' && (
          <div className="overflow-hidden rounded-3xl border border-emerald-200 bg-white shadow-elevated">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-100 bg-emerald-50 px-6 py-5 sm:px-8">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-status-success text-white">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                    Verification Successful
                  </p>
                  <h2 className="text-lg font-extrabold text-navy sm:text-xl">
                    Authentic INTERNIQO Certificate
                  </h2>
                </div>
              </div>
              <Badge variant="success" dot>
                Valid Credential
              </Badge>
            </div>

            <div className="p-6 sm:p-8">
              <dl className="grid gap-5 sm:grid-cols-2">
                <div className="rounded-xl bg-surface p-4">
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                    Student Name
                  </dt>
                  <dd className="mt-1 text-base font-bold text-navy">
                    {result.certificate.studentName}
                  </dd>
                </div>
                <div className="rounded-xl bg-surface p-4">
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                    Certificate Number
                  </dt>
                  <dd className="mt-1 font-mono text-base font-bold text-navy">
                    {result.certificate.certificateNumber}
                  </dd>
                </div>
                <div className="rounded-xl bg-surface p-4 sm:col-span-2">
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                    Internship Title
                  </dt>
                  <dd className="mt-1 flex items-center gap-2 text-base font-bold text-navy">
                    <Award className="h-4.5 w-4.5 text-brand-blue" />
                    <span>{result.certificate.internshipTitle}</span>
                  </dd>
                </div>
                <div className="rounded-xl bg-surface p-4">
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                    Issuing Organization
                  </dt>
                  <dd className="mt-1 text-sm font-bold text-navy">
                    {result.certificate.issuingOrganization || 'INTERNIQO'}
                  </dd>
                </div>
                <div className="rounded-xl bg-surface p-4">
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                    Issue Date
                  </dt>
                  <dd className="mt-1 text-sm font-bold text-navy">
                    {formatDate(result.certificate.issueDate)}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        )}

        {/* REVOKED RESULT */}
        {result?.found && result.status === 'Revoked' && (
          <div className="overflow-hidden rounded-3xl border border-red-200 bg-white shadow-elevated">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-red-100 bg-red-50 px-6 py-5 sm:px-8">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-status-danger text-white">
                  <XCircle className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-red-700">
                    Credential Revoked
                  </p>
                  <h2 className="text-lg font-extrabold text-navy sm:text-xl">
                    Certificate Is No Longer Valid
                  </h2>
                </div>
              </div>
              <Badge variant="danger" dot>
                Revoked
              </Badge>
            </div>
            <div className="space-y-4 p-6 sm:p-8">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-surface p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                    Certificate Number
                  </p>
                  <p className="mt-1 font-mono text-sm font-bold text-navy">
                    {result.certificate.certificateNumber}
                  </p>
                </div>
                <div className="rounded-xl bg-surface p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                    Revoked On
                  </p>
                  <p className="mt-1 text-sm font-bold text-navy">
                    {formatDate(result.certificate.revokedAt)}
                  </p>
                </div>
              </div>
              {result.certificate.revocationReason && (
                <div className="rounded-xl border border-red-100 bg-red-50/50 p-4 text-sm text-red-900">
                  <p className="text-xs font-bold uppercase tracking-wider text-red-700">
                    Public Status Note
                  </p>
                  <p className="mt-1">{result.certificate.revocationReason}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* NOT FOUND / INVALID RESULT */}
        {result && !result.found && (
          <div className="rounded-3xl border border-amber-200 bg-white p-8 text-center shadow-card">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-xl font-bold text-navy">Certificate Not Found</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
              {result.message ||
                'No issued certificate matches the ID you entered. Verify the spelling and format (INTQ-YYYY-XXXXXX).'}
            </p>
          </div>
        )}

        {/* Privacy note */}
        <div className="card-surface flex items-start gap-3 p-5 text-xs text-ink-muted sm:text-sm">
          <Lock className="mt-0.5 h-4.5 w-4.5 shrink-0 text-navy" />
          <p className="leading-relaxed">
            <strong className="text-navy">Privacy Protection:</strong> Public verification reveals
            only essential credential fields (student name, internship title, issuing organization,
            certificate number, issue date, and status). Personal email addresses, phone numbers,
            payment records, and internal review feedback are never exposed publicly.
          </p>
        </div>
      </section>
    </div>
  );
}
