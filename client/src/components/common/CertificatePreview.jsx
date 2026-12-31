import { QrCode, ShieldCheck } from 'lucide-react';
import logoDark from '../../assets/interniqo-logo-dark.png';
import ceoSignature from '../../assets/ceo-signature.png';

export function CertificatePreview({ compact = false }) {
  return (
    <div className="relative mx-auto w-full max-w-xl rounded-2xl border border-slate-200/90 bg-white p-3 shadow-elevated sm:p-4">
      {/* Inner double border */}
      <div className="relative overflow-hidden rounded-xl border-2 border-navy/85 bg-white p-5 sm:p-7">
        {/* Corner accents */}
        <div className="pointer-events-none absolute left-2 top-2 h-5 w-5 border-l-2 border-t-2 border-brand-blue/60" />
        <div className="pointer-events-none absolute right-2 top-2 h-5 w-5 border-r-2 border-t-2 border-brand-blue/60" />
        <div className="pointer-events-none absolute bottom-2 left-2 h-5 w-5 border-b-2 border-l-2 border-brand-purple/60" />
        <div className="pointer-events-none absolute bottom-2 right-2 h-5 w-5 border-b-2 border-r-2 border-brand-purple/60" />

        {/* Watermark label */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="-rotate-12 select-none font-display text-3xl font-extrabold uppercase tracking-[0.25em] text-navy/[0.045] sm:text-5xl">
            Sample
          </span>
        </div>

        <div className="relative z-10 text-center">
          <div className="flex items-center justify-between text-left">
            <img
              src={logoDark}
              alt="INTERNIQO — Learn. Build. Submit. Achieve."
              className="h-10 w-auto object-contain sm:h-11"
            />
            <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-brand-blue">
              Sample Preview
            </span>
          </div>

          <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.22em] text-brand-purple">
            Certificate of Internship Completion
          </p>
          <p className="mt-2 text-[11px] text-ink-muted">This is to certify that</p>
          <p className="mt-1 font-display text-xl font-extrabold text-navy sm:text-2xl">
            [Student Full Name]
          </p>
          <div className="mx-auto mt-1 h-0.5 w-36 bg-brand-blue/30" />
          <p className="mt-3 text-xs leading-relaxed text-ink-muted">
            has successfully completed the{' '}
            <span className="font-semibold text-navy">Full Stack Development Internship</span> at
            INTERNIQO after completing all mandatory projects and evaluation.
          </p>

          {!compact && (
            <div className="mt-6 flex items-end justify-between border-t border-slate-100 pt-4 text-left">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-subtle">
                  Certificate ID
                </p>
                <p className="font-mono text-xs font-bold text-navy">INTQ-2026-000001</p>
                <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-status-success">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>QR Verifiable</span>
                </div>
              </div>

              <div className="flex flex-col items-center text-center">
                <img
                  src={ceoSignature}
                  alt="CEO Signature"
                  className="-mb-1 h-9 w-auto object-contain"
                />
                <div className="h-px w-28 bg-slate-300" />
                <p className="mt-1 text-[10px] font-semibold text-navy">Authorized Signatory</p>
                <p className="text-[9px] text-ink-muted">CEO, INTERNIQO</p>
              </div>

              <div className="flex flex-col items-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-slate-200 bg-surface p-1 text-navy">
                  <QrCode className="h-9 w-9" />
                </div>
                <span className="mt-0.5 text-[9px] text-ink-subtle">Scan to verify</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
