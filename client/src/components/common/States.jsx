import { AlertCircle, Inbox, Info } from 'lucide-react';
import { Button } from './Button';

export function EmptyState({ icon: Icon = Inbox, title, description, actionLabel, onAction }) {
  return (
    <div className="card-surface flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-50 text-navy">
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="mt-4 text-lg font-bold text-navy">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-md text-sm text-ink-muted">{description}</p>
      )}
      {actionLabel && onAction && (
        <Button onClick={onAction} variant="secondary" className="mt-5">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function ErrorState({ title = 'Something went wrong', description, onRetry }) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50/60 px-6 py-10 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100 text-status-danger">
        <AlertCircle className="h-6 w-6" />
      </div>
      <h3 className="mt-3 text-base font-bold text-navy">{title}</h3>
      {description && <p className="mt-1 text-sm text-ink-muted">{description}</p>}
      {onRetry && (
        <Button onClick={onRetry} variant="secondary" size="sm" className="mt-4">
          Try Again
        </Button>
      )}
    </div>
  );
}

export function DemoBanner({ visible, context = 'records' }) {
  if (!visible) return null;
  return (
    <div
      role="status"
      className="flex items-start gap-2.5 rounded-xl border border-amber-200/90 bg-amber-50/90 px-4 py-2.5 text-xs text-amber-900 sm:items-center sm:text-sm"
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 sm:mt-0" />
      <p>
        <span className="font-semibold">Demo Preview Mode:</span> Showing clearly labeled sample{' '}
        {context} because the live Express/MongoDB backend is not currently connected. Start{' '}
        <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[11px]">server</code>{' '}
        with MongoDB to load live database data.
      </p>
    </div>
  );
}
