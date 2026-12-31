export function InternshipCardSkeleton() {
  return (
    <div className="card-surface flex h-full animate-pulse flex-col p-6">
      <div className="flex items-center justify-between gap-2">
        <div className="h-6 w-28 rounded-full bg-slate-200/80" />
        <div className="h-6 w-24 rounded-full bg-slate-200/80" />
      </div>
      <div className="mt-4 h-6 w-4/5 rounded-lg bg-slate-200/90" />
      <div className="mt-2 h-4 w-full rounded bg-slate-100" />
      <div className="mt-1.5 h-4 w-5/6 rounded bg-slate-100" />
      <div className="mt-5 flex flex-wrap gap-1.5">
        <div className="h-6 w-16 rounded-md bg-slate-100" />
        <div className="h-6 w-14 rounded-md bg-slate-100" />
        <div className="h-6 w-20 rounded-md bg-slate-100" />
      </div>
      <div className="mt-6 grid grid-cols-3 gap-2 border-t border-slate-100 pt-4">
        <div className="h-9 rounded-lg bg-slate-100" />
        <div className="h-9 rounded-lg bg-slate-100" />
        <div className="h-9 rounded-lg bg-slate-100" />
      </div>
      <div className="mt-5 flex gap-2.5">
        <div className="h-10 flex-1 rounded-xl bg-slate-200/80" />
        <div className="h-10 w-24 rounded-xl bg-slate-200/80" />
      </div>
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="flex min-h-[55vh] flex-col items-center justify-center gap-3 px-4">
      <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-navy-100 border-t-brand-blue" />
      <p className="text-sm font-medium text-ink-muted">Loading INTERNIQO…</p>
    </div>
  );
}
