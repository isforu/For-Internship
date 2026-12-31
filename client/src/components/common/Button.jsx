import { cn } from '../../utils/formatters';

const variants = {
  primary:
    'bg-brand-blue text-white shadow-sm hover:bg-brand-blue-dark focus-visible:ring-brand-blue/30 active:scale-[0.99]',
  navy:
    'bg-navy text-white shadow-sm hover:bg-navy-800 focus-visible:ring-navy/30 active:scale-[0.99]',
  secondary:
    'border border-slate-200 bg-white text-navy shadow-sm hover:border-navy-200 hover:bg-navy-50/50 focus-visible:ring-navy/15',
  ghost:
    'text-ink hover:bg-slate-100 hover:text-navy focus-visible:ring-slate-300',
  danger:
    'bg-status-danger text-white shadow-sm hover:bg-red-700 focus-visible:ring-red-300',
  soft:
    'bg-navy-50 text-navy hover:bg-navy-100 focus-visible:ring-navy/20',
};

const sizes = {
  sm: 'h-9 px-3.5 text-xs gap-1.5 rounded-lg',
  md: 'h-10 px-4.5 text-sm gap-2 rounded-xl px-5',
  lg: 'h-12 px-6 text-sm sm:text-base gap-2.5 rounded-xl',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center font-semibold transition-all duration-150 focus:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-60',
        variants[variant] || variants.primary,
        sizes[size] || sizes.md,
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
