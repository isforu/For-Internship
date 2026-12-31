import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { WORKFLOW_STEPS } from '../../utils/constants';
import { DynamicIcon } from '../../components/common/DynamicIcon';
import { Badge } from '../../components/common/Badge';

const ACTOR_BADGE = {
  Student: 'blue',
  Admin: 'purple',
  System: 'navy',
};

export function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-surface pb-20">
      {/* Hero header */}
      <section className="border-b border-slate-200/80 bg-white py-14 sm:py-16">
        <div className="container-app max-w-4xl text-center">
          <span className="inline-flex items-center rounded-full border border-blue-100 bg-blue-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-brand-blue">
            End-to-End Workflow
          </span>
          <h1 className="mt-4 font-display text-3xl font-extrabold text-navy sm:text-5xl">
            How INTERNIQO Works
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
            Every step from account registration to publicly verifiable certificate download is
            structured, auditable, and enforced by backend business logic.
          </p>

          {/* Compact horizontal flow summary */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-1.5 text-xs font-semibold text-navy">
            {WORKFLOW_STEPS.map((s, idx) => (
              <span key={s.step} className="inline-flex items-center gap-1.5">
                <span className="rounded-lg border border-slate-200 bg-surface px-2.5 py-1">
                  {s.title}
                </span>
                {idx < WORKFLOW_STEPS.length - 1 && (
                  <ArrowRight className="h-3.5 w-3.5 text-brand-blue" />
                )}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Detailed 10-step timeline */}
      <section className="container-app mt-12 max-w-5xl">
        <div className="space-y-4">
          {WORKFLOW_STEPS.map((item) => (
            <div
              key={item.step}
              className="card-surface flex flex-col gap-4 p-6 sm:flex-row sm:items-start sm:gap-6"
            >
              <div className="flex items-center gap-3 sm:flex-col sm:items-center sm:gap-2">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-navy text-white shadow-sm">
                  <DynamicIcon name={item.icon} className="h-5.5 w-5.5" />
                </div>
                <span className="font-mono text-xs font-bold text-ink-subtle">
                  STEP {String(item.step).padStart(2, '0')}
                </span>
              </div>

              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-lg font-bold text-navy sm:text-xl">{item.title}</h2>
                  <Badge variant={ACTOR_BADGE[item.actor] || 'neutral'}>
                    {item.actor} Action
                  </Badge>
                </div>
                <p className="mt-1.5 text-sm font-medium text-ink">{item.shortDesc}</p>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{item.details}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Certification Gate Box */}
        <div className="mt-12 rounded-3xl border border-navy-200/80 bg-white p-6 shadow-card sm:p-8">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-6 w-6 text-status-success" />
            <h2 className="text-xl font-bold text-navy">
              Mandatory Conditions for Certificate Issuance
            </h2>
          </div>
          <p className="mt-2 text-sm text-ink-muted">
            To protect credential integrity, the INTERNIQO backend enforces all four rules before
            generating any PDF certificate:
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {[
              'Internship status is Completed (all mandatory tasks approved)',
              'Zero pending revisions remain on mandatory deliverables',
              'Certificate fee is verified via Razorpay signature & webhook',
              'Authorized administrator approves issuance explicitly',
            ].map((cond) => (
              <div key={cond} className="flex items-start gap-2.5 rounded-xl bg-surface p-4 text-sm text-ink">
                <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-status-success" />
                <span>{cond}</span>
              </div>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to="/internships"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand-blue px-6 text-sm font-semibold text-white transition hover:bg-brand-blue-dark"
            >
              Browse Internships
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/verify-certificate"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 text-sm font-semibold text-navy transition hover:bg-navy-50"
            >
              Verify a Certificate
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
