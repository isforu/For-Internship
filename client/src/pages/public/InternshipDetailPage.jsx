import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  GraduationCap,
  IndianRupee,
  ListChecks,
  ShieldCheck,
  Target,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchInternshipBySlug } from '../../services/publicService';
import { applyInternshipApi } from '../../services/studentService';
import { formatCurrency } from '../../utils/formatters';
import { Badge, DifficultyBadge, EnrollmentBadge } from '../../components/common/Badge';
import { PageLoader } from '../../components/common/Skeletons';
import { DemoBanner, EmptyState } from '../../components/common/States';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { InternshipCard } from '../../components/common/InternshipCard';

export function InternshipDetailPage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const [internship, setInternship] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);

  const [termsAccepted, setTermsAccepted] = useState(false);
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      const res = await fetchInternshipBySlug(slug);
      if (!active) return;
      setInternship(res.data);
      setRelated(res.related || []);
      setIsDemo(res.source === 'demo');
      setLoading(false);
      if (searchParams.get('apply') === '1' && res.data?.enrollmentStatus === 'Open') {
        setApplyModalOpen(true);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [slug, searchParams]);

  const handleConfirmApply = async () => {
    if (!termsAccepted) {
      toast.error('Please accept the unpaid internship & certificate fee disclosure first.');
      return;
    }
    if (!isAuthenticated || !user) {
      setApplyModalOpen(false);
      toast.success('Sign in to complete your enrollment.');
      navigate(`/login?redirect=/internships/${internship.slug}?apply=1`);
      return;
    }
    if (user.role !== 'student') {
      toast.error('Only student accounts can enroll in internships.');
      return;
    }
    setApplying(true);
    try {
      await applyInternshipApi(internship._id, true);
      setApplyModalOpen(false);
      toast.success('Successfully enrolled! Your tasks are now ready.');
      navigate('/student/internships');
    } catch (err) {
      if (err.status === 409) {
        toast.success('You are already enrolled in this internship.');
        navigate('/student/internships');
      } else {
        toast.error(err.userMessage || 'Unable to complete enrollment right now.');
      }
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <PageLoader />;

  if (!internship) {
    return (
      <div className="container-app py-16">
        <EmptyState
          title="Internship Not Found"
          description="The requested internship track may have been removed or its URL may have changed."
          actionLabel="Browse All Internships"
          onAction={() => navigate('/internships')}
        />
      </div>
    );
  }

  const isOpen = internship.enrollmentStatus === 'Open';

  return (
    <div className="min-h-screen bg-surface pb-20">
      {/* Top breadcrumb & hero */}
      <section className="border-b border-slate-200/80 bg-white py-10 sm:py-12">
        <div className="container-app">
          <Link
            to="/internships"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition hover:text-navy"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Internships
          </Link>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Badge variant="navy">{internship.domain}</Badge>
            <DifficultyBadge level={internship.difficulty} />
            <EnrollmentBadge status={internship.enrollmentStatus} />
            <Badge variant="neutral">Unpaid · No Stipend</Badge>
          </div>

          <h1 className="mt-4 max-w-4xl font-display text-2xl font-extrabold leading-tight text-navy sm:text-4xl">
            {internship.title}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink-muted sm:text-base">
            {internship.summary || internship.description}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-6 text-sm">
            <div className="flex items-center gap-2 text-ink">
              <Clock className="h-4.5 w-4.5 text-brand-blue" />
              <span><strong>{internship.duration}</strong> duration</span>
            </div>
            <div className="flex items-center gap-2 text-ink">
              <ListChecks className="h-4.5 w-4.5 text-brand-blue" />
              <span><strong>{internship.taskCount ?? internship.tasks?.length ?? 0}</strong> practical tasks</span>
            </div>
            <div className="flex items-center gap-2 text-ink">
              <IndianRupee className="h-4.5 w-4.5 text-brand-blue" />
              <span>
                <strong>{formatCurrency(internship.certificateFee)}</strong> post-completion cert. fee
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="container-app mt-8">
        <DemoBanner visible={isDemo} context="internship details" />

        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          {/* Main content column */}
          <div className="space-y-6 lg:col-span-8">
            {/* Full description */}
            <div className="card-surface p-6 sm:p-7">
              <h2 className="text-xl font-bold text-navy">Program Overview</h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
                {internship.description}
              </p>
            </div>

            {/* Objectives */}
            {internship.objectives?.length > 0 && (
              <div className="card-surface p-6 sm:p-7">
                <div className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-brand-blue" />
                  <h2 className="text-xl font-bold text-navy">Internship Objectives</h2>
                </div>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {internship.objectives.map((obj) => (
                    <li
                      key={obj}
                      className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-surface/60 p-3.5 text-sm text-ink"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-status-success" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Tasks preview */}
            {internship.tasks?.length > 0 && (
              <div className="card-surface p-6 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xl font-bold text-navy">Assigned Project Tasks</h2>
                  <span className="text-xs font-medium text-ink-muted">
                    {internship.taskReleasePolicy}
                  </span>
                </div>

                <div className="mt-5 space-y-3">
                  {internship.tasks.map((task) => (
                    <div
                      key={task.order}
                      className="rounded-xl border border-slate-200/80 bg-surface/60 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-navy text-xs font-bold text-white">
                            {String(task.order).padStart(2, '0')}
                          </span>
                          <h3 className="text-sm font-bold text-navy sm:text-base">{task.title}</h3>
                        </div>
                        <div className="flex items-center gap-2">
                          {task.estimatedTime && (
                            <span className="text-xs font-medium text-ink-muted">
                              {task.estimatedTime}
                            </span>
                          )}
                          <Badge variant={task.isMandatory ? 'blue' : 'neutral'}>
                            {task.isMandatory ? 'Mandatory' : 'Optional'}
                          </Badge>
                        </div>
                      </div>
                      <p className="mt-2 pl-9 text-xs leading-relaxed text-ink-muted sm:text-sm">
                        {task.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Skills & Outcomes */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="card-surface p-6">
                <h2 className="text-lg font-bold text-navy">Skills Covered</h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {(internship.skills || []).map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-slate-200 bg-surface px-3 py-1.5 text-xs font-semibold text-navy"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="card-surface p-6">
                <div className="flex items-center gap-2">
                  <GraduationCap className="h-5 w-5 text-brand-purple" />
                  <h2 className="text-lg font-bold text-navy">Learning Outcomes</h2>
                </div>
                <ul className="mt-4 space-y-2.5">
                  {(internship.learningOutcomes || []).map((out) => (
                    <li key={out} className="flex items-start gap-2 text-sm text-ink-muted">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-purple" />
                      <span>{out}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Eligibility & Start conditions */}
            <div className="card-surface p-6 sm:p-7">
              <h2 className="text-xl font-bold text-navy">Eligibility & Start Conditions</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-100 bg-surface/60 p-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-ink-subtle">
                    Who Can Apply
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink">{internship.eligibility}</p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-surface/60 p-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-ink-subtle">
                    Start Conditions
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink">
                    {internship.startCondition || 'Immediate self-paced access after enrollment.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Certificate requirements */}
            <div className="card-surface p-6 sm:p-7">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-brand-blue" />
                <h2 className="text-xl font-bold text-navy">Certificate Requirements</h2>
              </div>
              <ul className="mt-4 space-y-2.5 text-sm text-ink-muted">
                {[
                  'Active enrollment in this internship track.',
                  'All mandatory tasks submitted with valid GitHub and live project URLs.',
                  'Every mandatory submission approved by an authorized administrator.',
                  `Payment of the mandatory certificate fee (${formatCurrency(internship.certificateFee)}) after completion is unlocked.`,
                  'Final authorized admin approval before PDF certificate generation.',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-status-success" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Sticky sidebar enrollment card */}
          <aside className="lg:col-span-4">
            <div className="card-surface sticky top-24 p-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                    Certificate Fee
                  </p>
                  <p className="mt-0.5 font-display text-3xl font-extrabold text-navy">
                    {formatCurrency(internship.certificateFee)}
                  </p>
                  <p className="text-[11px] text-ink-muted">
                    Payable only after task completion
                  </p>
                </div>
                <div className="rounded-xl bg-emerald-50 px-3 py-1.5 text-center">
                  <p className="text-[10px] font-bold uppercase text-status-success">Enrollment</p>
                  <p className="text-sm font-extrabold text-status-success">₹0</p>
                </div>
              </div>

              {/* Mandatory honest disclosure */}
              <div className="mt-4 rounded-xl border border-amber-200/80 bg-amber-50/80 p-3.5 text-xs leading-relaxed text-amber-950">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <p>
                    <strong>Important Terms:</strong> This internship is <strong>unpaid</strong>{' '}
                    (no stipend). Certificate issuance requires approved mandatory tasks, payment
                    of {formatCurrency(internship.certificateFee)}, and admin approval. Payment
                    alone does not guarantee a certificate.
                  </p>
                </div>
              </div>

              {/* Terms acceptance checkbox */}
              <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-xs text-ink-muted">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  disabled={!isOpen}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-blue focus:ring-brand-blue"
                />
                <span>
                  I understand this internship is unpaid, agree to the{' '}
                  <Link to="/terms-and-conditions" className="font-semibold text-brand-blue hover:underline">
                    Terms & Conditions
                  </Link>
                  , and acknowledge the mandatory certificate fee after completion.
                </span>
              </label>

              <Button
                variant={isOpen ? 'primary' : 'secondary'}
                size="lg"
                className="mt-5 w-full"
                disabled={!isOpen}
                onClick={() => {
                  if (!termsAccepted) {
                    setApplyModalOpen(true);
                    return;
                  }
                  handleConfirmApply();
                }}
              >
                {isOpen ? (
                  <>
                    Apply for Internship
                    <ArrowRight className="h-4 w-4" />
                  </>
                ) : (
                  'Enrollment Currently Closed'
                )}
              </Button>

              <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-ink-muted">
                <div className="flex justify-between">
                  <span>Participation</span>
                  <span className="font-semibold text-navy">Unpaid (No Stipend)</span>
                </div>
                <div className="flex justify-between">
                  <span>Duration</span>
                  <span className="font-semibold text-navy">{internship.duration}</span>
                </div>
                <div className="flex justify-between">
                  <span>Difficulty</span>
                  <span className="font-semibold text-navy">{internship.difficulty}</span>
                </div>
                <div className="flex justify-between">
                  <span>Evaluation</span>
                  <span className="font-semibold text-navy">Admin Code & Live Review</span>
                </div>
                <div className="flex justify-between">
                  <span>Credential</span>
                  <span className="font-semibold text-navy">QR-Verifiable PDF</span>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Related internships */}
        {related.length > 0 && (
          <section className="mt-16 border-t border-slate-200/80 pt-12">
            <h2 className="text-2xl font-bold text-navy">Explore Other Tracks</h2>
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <InternshipCard key={item._id} internship={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Confirmation Modal */}
      <Modal
        open={applyModalOpen}
        onClose={() => setApplyModalOpen(false)}
        title="Confirm Enrollment Disclosure"
        subtitle={internship.title}
      >
        <div className="space-y-4 text-sm text-ink-muted">
          <p>Before proceeding to student sign-in and enrollment, please confirm:</p>
          <ul className="space-y-2 rounded-xl border border-slate-200 bg-surface p-4 text-xs text-ink sm:text-sm">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-blue" />
              <span>This internship is <strong>unpaid</strong> and does not offer a stipend.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-blue" />
              <span>Completion requires submitting and passing <strong>all mandatory tasks</strong> under admin review.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-blue" />
              <span>
                The mandatory certificate fee of <strong>{formatCurrency(internship.certificateFee)}</strong>{' '}
                is payable only after completion, and final issuance requires admin approval.
              </span>
            </li>
          </ul>
          <label className="flex cursor-pointer items-start gap-2.5 text-xs text-ink">
            <input
              type="checkbox"
              checked={termsAccepted}
              onChange={(e) => setTermsAccepted(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-blue focus:ring-brand-blue"
            />
            <span>I have read and accept the disclosure and Terms & Conditions.</span>
          </label>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="secondary" onClick={() => setApplyModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleConfirmApply} disabled={applying}>
              {applying
                ? 'Enrolling…'
                : isAuthenticated
                  ? 'Confirm & Enroll'
                  : 'Continue to Login'}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
