import { cn } from '../../utils/formatters';

const badgeStyles = {
  navy: 'bg-navy-50 text-navy border border-navy-100',
  blue: 'bg-blue-50 text-brand-blue border border-blue-100',
  purple: 'bg-purple-50 text-brand-purple border border-purple-100',
  success: 'bg-emerald-50 text-status-success border border-emerald-200/80',
  warning: 'bg-amber-50 text-amber-700 border border-amber-200/80',
  danger: 'bg-red-50 text-status-danger border border-red-200/80',
  neutral: 'bg-slate-100 text-ink-muted border border-slate-200',
};

export function Badge({ children, variant = 'neutral', className = '', dot = false }) {
  return (
    <span className={cn('badge-pill', badgeStyles[variant] || badgeStyles.neutral, className)}>
      {dot && (
        <span
          className={cn(
            'h-1.5 w-1.5 rounded-full',
            variant === 'success' && 'bg-status-success',
            variant === 'danger' && 'bg-status-danger',
            variant === 'warning' && 'bg-status-warning',
            variant === 'blue' && 'bg-brand-blue',
            variant === 'purple' && 'bg-brand-purple',
            variant === 'navy' && 'bg-navy',
            variant === 'neutral' && 'bg-slate-400'
          )}
        />
      )}
      {children}
    </span>
  );
}

export function DifficultyBadge({ level }) {
  const map = {
    Beginner: 'success',
    Intermediate: 'blue',
    Advanced: 'purple',
  };
  return <Badge variant={map[level] || 'neutral'}>{level}</Badge>;
}

export function EnrollmentBadge({ status }) {
  const isOpen = status === 'Open';
  return (
    <Badge variant={isOpen ? 'success' : 'danger'} dot>
      {isOpen ? 'Enrollment Open' : 'Enrollment Closed'}
    </Badge>
  );
}
