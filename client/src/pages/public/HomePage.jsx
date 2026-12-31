import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Compass,
  FolderGit2,
  Layers,
  Lock,
  ShieldCheck,
  Sparkles,
  Target,
  UserCheck,
} from 'lucide-react';
import { fetchInternships } from '../../services/publicService';
import { FAQ_ITEMS, INTERNSHIP_DOMAINS, WORKFLOW_STEPS } from '../../utils/constants';
import { SectionHeader } from '../../components/common/SectionHeader';
import { InternshipCard } from '../../components/common/InternshipCard';
import { InternshipCardSkeleton } from '../../components/common/Skeletons';
import { DemoBanner } from '../../components/common/States';
import { CertificatePreview } from '../../components/common/CertificatePreview';
import { Accordion } from '../../components/common/Accordion';
import { DynamicIcon } from '../../components/common/DynamicIcon';
import devWorkspaceImg from '../../assets/developer-workspace.jpg';

const PLATFORM_PILLARS = [
  { label: 'Technical Domains', value: '15', note: 'Structured career tracks' },
  { label: 'Workflow Stages', value: '10', note: 'Register to verified PDF' },
  { label: 'Mandatory Reviews', value: '100%', note: 'Admin-evaluated submissions' },
  { label: 'Stipend / Upfront Fee', value: '₹0', note: 'Unpaid; post-completion cert fee' },
];

const WHY_CHOOSE = [
  {
    icon: Code2,
    title: 'Real-World Project Tasks',
    description:
      'Every track replaces passive lectures with concrete engineering specifications, GitHub deliverables, and live deployment URLs.',
  },
  {
    icon: ClipboardCheck,
    title: 'Admin Review & Revision Loop',
    description:
      'Submit work, receive structured feedback, fix gaps, and resubmit. Every version is logged transparently for quality assurance.',
  },
  {
    icon: ShieldCheck,
    title: 'Upfront Policy Transparency',
    description:
      'Unpaid participation and the mandatory post-completion certificate fee are disclosed before enrollment—zero hidden surprises.',
  },
  {
    icon: Award,
    title: 'Approval-Gated Certification',
    description:
      'Payment alone never issues a certificate. Credentials require approved mandatory tasks, verified payment, and admin approval.',
  },
  {
    icon: FolderGit2,
    title: 'Portfolio-Ready Proof',
    description:
      'Graduate from each program with documented repositories, deployed demos, and versioned project histories ready for interviews.',
  },
  {
    icon: Lock,
    title: 'Privacy-Safe Verification',
    description:
      'Employers verify credentials by ID or QR code on a public page without exposing student emails, phone numbers, or private data.',
  },
];

const JOURNEY_PHASES = [
  {
    phase: 'Phase 01',
    title: 'Discover & Enroll',
    points: [
      'Create a verified student profile',
      'Compare domains, difficulty & certificate fees',
      'Accept unpaid terms and enroll openly',
    ],
  },
  {
    phase: 'Phase 02',
    title: 'Build & Iterate',
    points: [
      'Follow ordered mandatory task briefs',
      'Push clean source code to GitHub',
      'Deploy live previews & submit versions',
    ],
  },
  {
    phase: 'Phase 03',
    title: 'Review & Complete',
    points: [
      'Receive structured admin review notes',
      'Resolve any revision requests promptly',
      'Unlock completion once all tasks pass',
    ],
  },
  {
    phase: 'Phase 04',
    title: 'Verify & Showcase',
    points: [
      'Pay disclosed certificate fee via Razorpay',
      'Pass final admin issuance approval',
      'Download QR-verifiable PDF credential',
    ],
  },
];

export function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      const res = await fetchInternships({ featured: true, limit: 6 });
      if (!active) return;
      setFeatured(res.data);
      setIsDemo(res.source === 'demo');
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden border-b border-slate-200/70 bg-white">
        <div className="bg-subtle-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="container-app relative py-16 sm:py-20 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left copy */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50/90 px-3.5 py-1.5 text-xs font-semibold text-brand-blue">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Task-Based Internship & Certification Portal</span>
              </div>
              <h1 className="mt-5 font-display text-3xl font-extrabold leading-[1.12] tracking-tight text-navy sm:text-5xl lg:text-[3.4rem]">
                Build Your Skills. Complete Real Projects.{' '}
                <span className="text-brand-blue">Achieve More.</span>
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
                Explore practical internship opportunities, develop real-world projects, showcase
                your skills, and earn an internship completion certificate through INTERNIQO.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  to="/internships"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand-blue px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-blue-dark sm:text-base"
                >
                  Explore Internships
                  <ArrowRight className="h-4.5 w-4.5" />
                </Link>
                <Link
                  to="/register"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 text-sm font-semibold text-navy shadow-sm transition hover:border-navy-200 hover:bg-navy-50/60 sm:text-base"
                >
                  Get Started
                </Link>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-ink-muted sm:text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-status-success" />
                  Unpaid & transparent fee policy
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-status-success" />
                  GitHub & live URL reviews
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-status-success" />
                  QR-verifiable certificates
                </span>
              </div>
            </div>

            {/* Right interactive SaaS portal preview illustration */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md rounded-3xl border border-slate-200/90 bg-surface p-4 shadow-elevated sm:p-5">
                {/* Browser chrome header */}
                <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  </div>
                  <span className="rounded-md bg-white px-2.5 py-0.5 font-mono text-[10px] font-medium text-ink-muted shadow-sm">
                    interniqo / student-portal
                  </span>
                  <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-brand-blue">
                    PREVIEW
                  </span>
                </div>

                {/* Inner dashboard cards */}
                <div className="mt-4 space-y-3">
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                          Active Track
                        </p>
                        <p className="mt-0.5 text-sm font-bold text-navy">
                          Full Stack MERN Development
                        </p>
                      </div>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-status-success">
                        3/4 Approved
                      </span>
                    </div>
                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full w-3/4 rounded-full bg-brand-blue" />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-ink-muted">
                      <span>Mandatory Tasks Progress</span>
                      <span className="font-semibold text-navy">75%</span>
                    </div>
                  </div>

                  {/* Mini task rows */}
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card">
                    <p className="text-xs font-bold text-navy">Submission Pipeline</p>
                    <ul className="mt-3 space-y-2.5">
                      {[
                        { label: 'Task 01 · Design System UI', state: 'Approved', tone: 'text-status-success bg-emerald-50' },
                        { label: 'Task 02 · Express REST API', state: 'Approved', tone: 'text-status-success bg-emerald-50' },
                        { label: 'Task 03 · JWT Auth & RBAC', state: 'Under Review', tone: 'text-amber-700 bg-amber-50' },
                        { label: 'Task 04 · Capstone Deploy', state: 'Pending', tone: 'text-ink-muted bg-slate-100' },
                      ].map((row) => (
                        <li
                          key={row.label}
                          className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-surface/60 px-3 py-2"
                        >
                          <span className="truncate text-xs font-medium text-ink">{row.label}</span>
                          <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${row.tone}`}>
                            {row.state}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Bottom verification strip */}
                  <div className="flex items-center justify-between rounded-2xl border border-navy-100 bg-navy p-4 text-white shadow-card">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
                        <Award className="h-5 w-5 text-blue-200" />
                      </div>
                      <div>
                        <p className="text-xs font-bold">Certificate Gate</p>
                        <p className="text-[11px] text-blue-200">
                          Review + Fee + Admin Approval
                        </p>
                      </div>
                    </div>
                    <ShieldCheck className="h-5 w-5 text-emerald-400" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PLATFORM STRUCTURE METRICS (Honest — no fake student/placement stats) */}
      <section className="border-b border-slate-200/70 bg-navy text-white">
        <div className="container-app py-10">
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            {PLATFORM_PILLARS.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 text-center sm:text-left"
              >
                <p className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-sm font-semibold text-blue-200">{stat.label}</p>
                <p className="mt-0.5 text-xs text-slate-300/80">{stat.note}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-center text-[11px] text-slate-300/75">
            Program structure metrics only. INTERNIQO does not display fabricated student counts,
            placement claims, or accreditation badges.
          </p>
        </div>
      </section>

      {/* 3. FEATURED INTERNSHIPS */}
      <section className="section-padding bg-surface">
        <div className="container-app">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeader
              align="left"
              eyebrow="Featured Programs"
              title="Practical Internship Tracks"
              description="Each track includes ordered project tasks, admin review, upfront certificate fee disclosure, and clear eligibility criteria."
            />
            <Link
              to="/internships"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-navy shadow-sm transition hover:border-navy-200 hover:bg-navy-50"
            >
              View All Internships
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {isDemo && (
            <div className="mt-6">
              <DemoBanner visible={isDemo} context="featured internships" />
            </div>
          )}

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {loading
              ? Array.from({ length: 6 }).map((_, idx) => <InternshipCardSkeleton key={idx} />)
              : featured.map((item) => <InternshipCard key={item._id} internship={item} />)}
          </div>
        </div>
      </section>

      {/* 4. INTERNSHIP DOMAINS (15 domains from spec) */}
      <section className="section-padding border-y border-slate-200/70 bg-white">
        <div className="container-app">
          <SectionHeader
            eyebrow="15 Technical Domains"
            title="Explore Opportunities Across Modern Tech"
            description="Browse structured internship tracks spanning web engineering, AI/ML, analytics, mobile, design, security, and cloud operations."
          />

          <div className="mt-10 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {INTERNSHIP_DOMAINS.map((domain) => (
              <Link
                key={domain.id}
                to={`/internships?domain=${encodeURIComponent(domain.name)}`}
                className="group rounded-2xl border border-slate-200/80 bg-surface/60 p-4 transition-all duration-150 hover:-translate-y-0.5 hover:border-brand-blue/40 hover:bg-white hover:shadow-card"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-50 text-navy transition-colors group-hover:bg-brand-blue group-hover:text-white">
                  <DynamicIcon name={domain.icon} className="h-5 w-5" />
                </div>
                <h3 className="mt-3 text-sm font-bold text-navy group-hover:text-brand-blue">
                  {domain.name}
                </h3>
                <p className="mt-1 text-xs text-ink-muted">{domain.countHint}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. HOW INTERNIQO WORKS */}
      <section className="section-padding bg-surface">
        <div className="container-app">
          <SectionHeader
            eyebrow="Transparent Process"
            title="How INTERNIQO Works"
            description="A clear 10-step workflow from registration and practical tasks through admin evaluation, payment verification, and credential issuance."
          />

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="card-surface flex h-full flex-col p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-navy text-xs font-bold text-white">
                    {String(item.step).padStart(2, '0')}
                  </span>
                  <span className="rounded-full bg-surface px-2.5 py-0.5 text-[10px] font-semibold text-ink-muted">
                    {item.actor}
                  </span>
                </div>
                <h3 className="mt-3.5 text-sm font-bold text-navy">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">{item.shortDesc}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 text-center">
            <Link
              to="/how-it-works"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-navy shadow-sm transition hover:border-navy-200 hover:bg-navy-50"
            >
              Read Full Step-by-Step Guide
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. WHY CHOOSE INTERNIQO */}
      <section className="section-padding border-y border-slate-200/70 bg-white">
        <div className="container-app">
          <SectionHeader
            eyebrow="Built for Credibility"
            title="Why Choose INTERNIQO"
            description="Engineered with strict completion logic, versioned project reviews, honest disclosures, and privacy-respecting certificate verification."
          />

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {WHY_CHOOSE.map((feature) => (
              <div key={feature.title} className="card-surface p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-brand-blue">
                  <feature.icon className="h-5.5 w-5.5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-navy">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. STUDENT JOURNEY */}
      <section className="section-padding bg-surface">
        <div className="container-app">
          <SectionHeader
            eyebrow="Student Journey"
            title="From Enrollment to Verified Portfolio"
            description="Progress through four structured phases designed to strengthen engineering discipline and tangible deliverables."
          />

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {JOURNEY_PHASES.map((jp, idx) => (
              <div key={jp.phase} className="card-surface relative flex h-full flex-col p-6">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-purple">
                  {jp.phase}
                </span>
                <h3 className="mt-1.5 text-lg font-bold text-navy">{jp.title}</h3>
                <ul className="mt-4 space-y-2.5">
                  {jp.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2 text-sm text-ink-muted">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-blue" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
                {idx < JOURNEY_PHASES.length - 1 && (
                  <div className="pointer-events-none absolute -right-3 top-1/2 hidden -translate-y-1/2 lg:flex">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-ink-subtle shadow-sm">
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. PROJECT-BASED LEARNING BENEFITS */}
      <section className="section-padding border-y border-slate-200/70 bg-white">
        <div className="container-app">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <SectionHeader
                align="left"
                eyebrow="Learning Approach"
                title="Why Project-Based Learning Works"
                description="Reading documentation alone rarely builds confidence. Shipping structured projects under review builds practical habits recruiters can inspect directly."
              />
              <div className="mt-5">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-brand-blue hover:text-brand-blue-dark"
                >
                  Learn about our philosophy
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="relative mt-6 overflow-hidden rounded-2xl border border-slate-200/80 bg-navy shadow-card">
                <img
                  src={devWorkspaceImg}
                  alt="Software developer building real-world projects on dual monitors"
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover object-[center_30%]"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-900/85 via-navy-900/30 to-transparent px-4 pb-3.5 pt-10">
                  <p className="text-xs font-semibold text-white">
                    Hands-on coding · Versioned reviews · Live deployments
                  </p>
                </div>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {[
                { icon: Target, title: 'Clear Task Specifications', desc: 'Defined requirements, expectations, and submission rubrics reduce guesswork.' },
                { icon: Layers, title: 'Iterative Code Quality', desc: 'Revision cycles mirror real engineering pull-request reviews and standards.' },
                { icon: Compass, title: 'Deployed Live Demos', desc: 'Students learn deployment, HTTPS links, environment variables, and debugging.' },
                { icon: UserCheck, title: 'Documented Accountability', desc: 'Every submission version, review note, and status update stays recorded.' },
              ].map((benefit) => (
                <div key={benefit.title} className="rounded-2xl border border-slate-200/80 bg-surface/70 p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-navy shadow-sm">
                    <benefit.icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-navy">{benefit.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">{benefit.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 9. CERTIFICATE EXPLANATION */}
      <section className="section-padding bg-surface">
        <div className="container-app">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="order-2 lg:order-1 lg:col-span-6">
              <CertificatePreview />
            </div>
            <div className="order-1 lg:order-2 lg:col-span-6">
              <SectionHeader
                align="left"
                eyebrow="Verifiable Credentials"
                title="Earned Through Completion, Verified by Anyone"
                description="Every INTERNIQO certificate carries a unique ID (e.g., INTQ-2026-000001) and QR code linking to our public verification portal."
              />
              <ul className="mt-6 space-y-3">
                {[
                  'All mandatory internship tasks submitted and approved by admin',
                  'No unresolved revision requests remaining on any mandatory task',
                  'Disclosed mandatory certificate fee paid and verified via Razorpay',
                  'Final authorized administrator approval prior to PDF generation',
                ].map((req) => (
                  <li key={req} className="flex items-start gap-2.5 text-sm text-ink">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-status-success" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/verify-certificate"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-navy px-5 text-sm font-semibold text-white transition hover:bg-navy-800"
                >
                  <ShieldCheck className="h-4.5 w-4.5" />
                  Verify a Certificate
                </Link>
                <Link
                  to="/internships"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-navy transition hover:bg-navy-50"
                >
                  View Certificate Fees
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. FAQ PREVIEW */}
      <section className="section-padding border-y border-slate-200/70 bg-white">
        <div className="container-app max-w-4xl">
          <SectionHeader
            eyebrow="Common Questions"
            title="Frequently Asked Questions"
            description="Straight answers about unpaid participation, certificate fees, admin reviews, and verification."
          />
          <div className="mt-10">
            <Accordion items={FAQ_ITEMS.slice(0, 6)} defaultOpenIndex={0} />
          </div>
          <div className="mt-8 text-center">
            <Link
              to="/faq"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-blue hover:text-brand-blue-dark"
            >
              View all FAQs
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 11. CALL TO ACTION */}
      <section className="section-padding bg-surface">
        <div className="container-app">
          <div className="overflow-hidden rounded-3xl bg-navy px-6 py-12 text-center text-white shadow-elevated sm:px-12 sm:py-16">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold text-blue-200">
              Learn. Build. Submit. Achieve.
            </span>
            <h2 className="mx-auto mt-4 max-w-2xl font-display text-2xl font-extrabold text-white sm:text-4xl">
              Ready to Build Projects That Speak for Your Skills?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Browse available domains, review upfront program policies and fees, and start your
              first task-based internship track today.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                to="/internships"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand-blue px-6 text-sm font-semibold text-white transition hover:bg-blue-500 sm:text-base"
              >
                Explore Internships
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/register"
                className="inline-flex h-12 items-center justify-center rounded-xl border border-white/25 bg-white/10 px-6 text-sm font-semibold text-white transition hover:bg-white/20 sm:text-base"
              >
                Create Student Account
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
