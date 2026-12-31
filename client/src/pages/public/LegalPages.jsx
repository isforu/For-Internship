import { Link } from 'react-router-dom';
import { FileText, AlertCircle } from 'lucide-react';

function LegalLayout({ title, updated, intro, sections }) {
  return (
    <div className="min-h-screen bg-surface pb-20">
      <section className="border-b border-slate-200/80 bg-white py-12 sm:py-14">
        <div className="container-app max-w-4xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold text-navy">
            <FileText className="h-3.5 w-3.5" />
            <span>Platform Policy</span>
          </div>
          <h1 className="mt-3 font-display text-3xl font-extrabold text-navy sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2 text-xs font-medium text-ink-subtle">Last updated: {updated}</p>
          <p className="mt-4 text-sm leading-relaxed text-ink-muted sm:text-base">{intro}</p>

          <div className="mt-5 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-950">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p>
              <strong>Template Notice:</strong> This policy reflects INTERNIQO’s operational model
              and should be reviewed by qualified legal counsel before production launch.
            </p>
          </div>
        </div>
      </section>

      <div className="container-app mt-10 max-w-4xl">
        <div className="card-surface divide-y divide-slate-100 p-6 sm:p-8">
          {sections.map((sec, idx) => (
            <section key={sec.heading} className={idx === 0 ? 'pb-6' : 'py-6 last:pb-0'}>
              <h2 className="text-lg font-bold text-navy">
                {idx + 1}. {sec.heading}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{sec.body}</p>
              {sec.bullets && (
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-ink-muted">
                  {sec.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-4 text-xs font-semibold text-brand-blue">
          <Link to="/privacy-policy" className="hover:underline">Privacy Policy</Link>
          <Link to="/terms-and-conditions" className="hover:underline">Terms & Conditions</Link>
          <Link to="/refund-policy" className="hover:underline">Refund Policy</Link>
          <Link to="/contact" className="hover:underline">Contact Support</Link>
        </div>
      </div>
    </div>
  );
}

export function PrivacyPolicyPage() {
  return (
    <LegalLayout
      title="Privacy Policy"
      updated="December 2026"
      intro="INTERNIQO respects student privacy and limits data collection to what is strictly necessary to operate internship workflows, evaluate submissions, process certificate fees, and verify issued credentials."
      sections={[
        {
          heading: 'Information We Collect',
          body: 'When you register and participate in an internship, we collect:',
          bullets: [
            'Account details: full name, email address, securely hashed password, phone number, college, branch, and graduation year.',
            'Optional profile links: GitHub, LinkedIn, and portfolio URLs.',
            'Project submissions: repository links, live URLs, descriptions, tech stacks, version history, and optional attachments.',
            'Transaction metadata: Razorpay order ID, payment ID, amount, currency, and verification status (never card numbers or CVVs).',
          ],
        },
        {
          heading: 'Public Certificate Verification Privacy',
          body: 'The public verification page displays only credential authenticity fields: student name, internship title, issuing organization, certificate number, issue date, and status (Valid or Revoked). Personal contact details and review notes are never exposed.',
        },
        {
          heading: 'Security Measures',
          body: 'INTERNIQO uses bcrypt password hashing, HTTP-only authentication cookies, strict CORS policies, Helmet headers, rate limiting, Zod validation, and role-based authorization on all protected APIs.',
        },
        {
          heading: 'Data Requests & Retention',
          body: 'Students may update profile fields anytime or contact support to request account assistance. Certificate verification and audit logs may be retained to uphold credential integrity.',
        },
      ]}
    />
  );
}

export function TermsConditionsPage() {
  return (
    <LegalLayout
      title="Terms & Conditions"
      updated="December 2026"
      intro="By creating an account or enrolling in an INTERNIQO internship track, you agree to the program structure, submission integrity standards, and fee disclosures below."
      sections={[
        {
          heading: 'Nature of Participation (Unpaid)',
          body: 'All internships offered on INTERNIQO are unpaid, task-based project programs. Participants do not receive a stipend, salary, or employment guarantee. INTERNIQO does not claim university accreditation or degree-granting status.',
        },
        {
          heading: 'Original Work & Submission Integrity',
          body: 'Students must submit original work matching task specifications. Plagiarism, copied repositories without attribution, fabricated live links, or malicious code may result in rejection, account suspension, or certificate revocation.',
        },
        {
          heading: 'Mandatory Evaluation & Completion Rules',
          body: 'All mandatory tasks must be submitted and approved by an authorized administrator. Admin decisions (Approve, Request Revision, Reject) are logged with feedback and timestamps.',
        },
        {
          heading: 'Certificate Fee & Approval Requirement',
          body: 'Every internship clearly discloses its mandatory certificate fee prior to enrollment. Fee payment becomes available only after completing all mandatory tasks. Successful payment alone does not guarantee certification—final authorized admin approval is mandatory prior to issuance.',
        },
        {
          heading: 'Certificate Revocation',
          body: 'INTERNIQO reserves the right to revoke any issued certificate with a documented reason if post-issuance fraud, plagiarism, or policy violations are identified.',
        },
      ]}
    />
  );
}

export function RefundPolicyPage() {
  return (
    <LegalLayout
      title="Refund Policy"
      updated="December 2026"
      intro="This policy outlines how certificate fee payments and refund requests are handled through Razorpay on INTERNIQO."
      sections={[
        {
          heading: 'Upfront Disclosure Before Payment',
          body: 'The certificate fee is displayed on every internship card and detail page prior to enrollment, and becomes payable only after the backend confirms all mandatory tasks are approved.',
        },
        {
          heading: 'Duplicate or Failed Transactions',
          body: 'Duplicate charges caused by technical errors or network interruptions are eligible for verification and refund after matching Razorpay order/payment records. Failed transactions debited from a bank account are typically reversed automatically by the payment gateway or issuing bank.',
        },
        {
          heading: 'Non-Issuance & Review Discrepancies',
          body: 'If a payment is verified but an authorized administrator cannot approve issuance due to non-compliance with integrity standards or unresolved task discrepancies, the case is reviewed individually by platform administrators.',
        },
        {
          heading: 'How to Request Support',
          body: 'Submit your registered email, internship title, and Razorpay Order/Payment ID via the Contact page. Do not send card numbers, CVVs, or OTPs.',
        },
      ]}
    />
  );
}
