import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="flex min-h-[65vh] items-center justify-center bg-surface px-4 py-16">
      <div className="card-surface max-w-md p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-50 text-navy">
          <Compass className="h-7 w-7" />
        </div>
        <p className="mt-4 font-mono text-xs font-bold uppercase tracking-widest text-brand-blue">
          Error 404
        </p>
        <h1 className="mt-1 font-display text-2xl font-extrabold text-navy">Page Not Found</h1>
        <p className="mt-2 text-sm text-ink-muted">
          The page you are looking for doesn’t exist or may have been moved.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
          <Link
            to="/"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-brand-blue px-5 text-sm font-semibold text-white transition hover:bg-brand-blue-dark"
          >
            <ArrowLeft className="h-4 w-4" />
            Back Home
          </Link>
          <Link
            to="/internships"
            className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-navy transition hover:bg-navy-50"
          >
            Explore Internships
          </Link>
        </div>
      </div>
    </div>
  );
}
