import { Link } from 'react-router-dom';
import { ArrowRight, Clock, IndianRupee, ListChecks } from 'lucide-react';
import { Badge, DifficultyBadge, EnrollmentBadge } from './Badge';
import { formatCurrency } from '../../utils/formatters';

export function InternshipCard({ internship }) {
  const isOpen = internship.enrollmentStatus === 'Open';
  const visibleSkills = (internship.skills || []).slice(0, 4);
  const extraSkills = Math.max(0, (internship.skills || []).length - visibleSkills.length);

  return (
    <article className="card-surface card-hover flex h-full flex-col p-6">
      {/* Top badges */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge variant="navy">{internship.domain}</Badge>
        <EnrollmentBadge status={internship.enrollmentStatus} />
      </div>

      {/* Title & summary */}
      <div className="mt-4 flex-1">
        <div className="mb-2 flex items-center gap-2">
          <DifficultyBadge level={internship.difficulty} />
          <span className="text-[11px] font-medium text-ink-subtle">Unpaid · Project-Based</span>
        </div>
        <h3 className="text-lg font-bold leading-snug text-navy">
          <Link
            to={`/internships/${internship.slug}`}
            className="transition-colors hover:text-brand-blue"
          >
            {internship.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-muted">
          {internship.summary || internship.description}
        </p>

        {/* Skills */}
        {visibleSkills.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {visibleSkills.map((skill) => (
              <span
                key={skill}
                className="rounded-md border border-slate-200/80 bg-surface px-2.5 py-1 text-[11px] font-medium text-ink"
              >
                {skill}
              </span>
            ))}
            {extraSkills > 0 && (
              <span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-semibold text-ink-muted">
                +{extraSkills}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Meta strip */}
      <div className="mt-5 grid grid-cols-3 gap-2 rounded-xl border border-slate-100 bg-surface/80 p-3 text-center">
        <div>
          <div className="flex items-center justify-center gap-1 text-[11px] text-ink-muted">
            <Clock className="h-3.5 w-3.5" />
            <span>Duration</span>
          </div>
          <p className="mt-0.5 text-xs font-bold text-navy">{internship.duration}</p>
        </div>
        <div className="border-x border-slate-200/80">
          <div className="flex items-center justify-center gap-1 text-[11px] text-ink-muted">
            <ListChecks className="h-3.5 w-3.5" />
            <span>Tasks</span>
          </div>
          <p className="mt-0.5 text-xs font-bold text-navy">
            {internship.taskCount ?? internship.tasks?.length ?? 0} Projects
          </p>
        </div>
        <div>
          <div className="flex items-center justify-center gap-1 text-[11px] text-ink-muted">
            <IndianRupee className="h-3.5 w-3.5" />
            <span>Cert. Fee</span>
          </div>
          <p className="mt-0.5 text-xs font-bold text-navy">
            {formatCurrency(internship.certificateFee)}
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-5 flex items-center gap-2.5">
        <Link
          to={`/internships/${internship.slug}`}
          className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-navy transition hover:border-navy-200 hover:bg-navy-50/60"
        >
          View Details
        </Link>
        <Link
          to={isOpen ? `/internships/${internship.slug}?apply=1` : `/internships/${internship.slug}`}
          className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-xl px-4 text-sm font-semibold transition ${
            isOpen
              ? 'bg-brand-blue text-white shadow-sm hover:bg-brand-blue-dark'
              : 'bg-slate-100 text-ink-muted hover:bg-slate-200'
          }`}
        >
          {isOpen ? (
            <>
              Apply
              <ArrowRight className="h-4 w-4" />
            </>
          ) : (
            'Closed'
          )}
        </Link>
      </div>
    </article>
  );
}
