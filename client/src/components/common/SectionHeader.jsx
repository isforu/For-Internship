import { cn } from '../../utils/formatters';

export function SectionHeader({
  eyebrow,
  title,
  description,
  align = 'center',
  className = '',
}) {
  return (
    <div
      className={cn(
        align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl text-left',
        className
      )}
    >
      {eyebrow && (
        <span className="mb-3 inline-flex items-center rounded-full border border-blue-100 bg-blue-50/90 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-brand-blue">
          {eyebrow}
        </span>
      )}
      <h2 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl lg:text-[2.25rem] lg:leading-[1.2]">
        {title}
      </h2>
      {description && (
        <p className="mt-3.5 text-sm leading-relaxed text-ink-muted sm:text-base">
          {description}
        </p>
      )}
    </div>
  );
}
