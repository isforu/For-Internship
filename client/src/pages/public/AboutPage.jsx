import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Code2,
  Compass,
  Eye,
  Info,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { SectionHeader } from '../../components/common/SectionHeader';
import devWorkspaceImg from '../../assets/developer-workspace.jpg';

export function AboutPage() {
  return (
    <div className="min-h-screen bg-surface pb-20">
      {/* Header */}
      <section className="border-b border-slate-200/80 bg-white py-14 sm:py-16">
        <div className="container-app max-w-4xl text-center">
          <span className="inline-flex items-center rounded-full border border-blue-100 bg-blue-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-brand-blue">
            About INTERNIQO
          </span>
          <h1 className="mt-4 font-display text-3xl font-extrabold text-navy sm:text-5xl">
            Practical Learning Built on Honest Expectations
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
            INTERNIQO is a task-based internship and certification portal focused on bridging the
            gap between classroom concepts and deployable real-world software projects.
          </p>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="container-app -mt-6">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="card-surface p-7 sm:p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-brand-blue">
              <Target className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-xl font-bold text-navy">Our Mission</h2>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-muted sm:text-base">
              To give students structured, hands-on project tracks where every submission is
              evaluated against real technical standards—helping learners build credible GitHub
              portfolios and deployed applications rather than passive completion badges.
            </p>
          </div>
          <div className="card-surface p-7 sm:p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-50 text-brand-purple">
              <Eye className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-xl font-bold text-navy">Our Vision</h2>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-muted sm:text-base">
              To operate a transparent, student-friendly internship platform where program rules,
              unpaid status, evaluation criteria, certificate fees, and credential verification are
              unambiguous from day one.
            </p>
          </div>
        </div>

        {/* Visual Showcase */}
        <div className="relative mt-8 overflow-hidden rounded-3xl border border-slate-200/80 bg-navy shadow-elevated">
          <img
            src={devWorkspaceImg}
            alt="Developer focused on practical coding work at a dual-monitor setup"
            loading="lazy"
            className="aspect-[16/8] w-full object-cover object-[center_28%] sm:aspect-[16/7]"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-900/90 via-navy-900/35 to-transparent p-5 sm:p-7">
            <p className="text-[11px] font-bold uppercase tracking-wider text-blue-200">
              Learn · Build · Submit · Achieve
            </p>
            <p className="mt-1 max-w-xl text-sm font-semibold text-white sm:text-base">
              Every internship track centers around real code repositories, live project links, and
              constructive reviewer feedback.
            </p>
          </div>
        </div>
      </section>

      {/* Learning Philosophy */}
      <section className="section-padding">
        <div className="container-app">
          <SectionHeader
            eyebrow="Learning Philosophy"
            title="How Our Platform Operates"
            description="Every workflow inside INTERNIQO reinforces practical engineering discipline, accountability, and verifiable proof of work."
          />

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: Code2,
                title: 'Build Real Artifacts',
                text: 'Students submit working GitHub repositories and live deployment URLs—never just multiple-choice quizzes.',
              },
              {
                icon: Compass,
                title: 'Structured Feedback Loops',
                text: 'Administrators approve qualifying work, request targeted revisions with actionable notes, or reject off-spec submissions.',
              },
              {
                icon: Award,
                title: 'Earned Verification',
                text: 'Certificates are generated only after backend completion checks, verified Razorpay payments, and final admin approval.',
              },
            ].map((item) => (
              <div key={item.title} className="card-surface p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50 text-navy">
                  <item.icon className="h-5.5 w-5.5" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-navy">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Transparency Commitment */}
      <section className="container-app">
        <div className="card-surface overflow-hidden border-navy-200/80">
          <div className="border-b border-slate-100 bg-navy px-6 py-5 text-white sm:px-8">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-5.5 w-5.5 text-emerald-400" />
              <h2 className="font-display text-xl font-bold text-white">
                Transparency & Business Model Commitment
              </h2>
            </div>
          </div>
          <div className="p-6 sm:p-8">
            <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
              Credibility starts with saying clearly what a platform is—and what it is not.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {[
                'All internship tracks are unpaid; students do not receive a stipend or salary.',
                'Enrollment is open to eligible registered students with no hidden upfront tuition.',
                'A disclosed mandatory certificate fee applies after successful task completion.',
                'Successful payment alone does not guarantee certificate issuance—admin approval is required.',
                'INTERNIQO is not a university or accredited degree-granting institution.',
                'Public certificate verification exposes only credential validity, never private contact details.',
              ].map((point) => (
                <div key={point} className="flex items-start gap-2.5 rounded-xl bg-surface p-4 text-sm text-ink">
                  <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-status-success" />
                  <span>{point}</span>
                </div>
              ))}
            </div>

            <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-blue-100 bg-blue-50/70 p-4 text-xs text-navy sm:text-sm">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-blue" />
              <p>
                Have questions about how certification fees or reviews work? Visit our{' '}
                <Link to="/faq" className="font-semibold text-brand-blue hover:underline">
                  FAQ page
                </Link>{' '}
                or{' '}
                <Link to="/contact" className="font-semibold text-brand-blue hover:underline">
                  contact support
                </Link>
                .
              </p>
            </div>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link
            to="/internships"
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand-blue px-6 text-sm font-semibold text-white transition hover:bg-brand-blue-dark"
          >
            Explore Internships
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/how-it-works"
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 text-sm font-semibold text-navy transition hover:bg-navy-50"
          >
            See How It Works
          </Link>
        </div>
      </section>
    </div>
  );
}
