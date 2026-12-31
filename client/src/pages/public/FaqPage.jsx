import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, MessageSquare } from 'lucide-react';
import { FAQ_ITEMS } from '../../utils/constants';
import { Accordion } from '../../components/common/Accordion';
import { cn } from '../../utils/formatters';

export function FaqPage() {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(FAQ_ITEMS.map((item) => item.category)))],
    []
  );

  const filtered = useMemo(() => {
    return FAQ_ITEMS.filter((item) => {
      const matchCategory = activeCategory === 'All' || item.category === activeCategory;
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q);
      return matchCategory && matchQuery;
    });
  }, [activeCategory, query]);

  return (
    <div className="min-h-screen bg-surface pb-20">
      <section className="border-b border-slate-200/80 bg-white py-14 sm:py-16">
        <div className="container-app max-w-3xl text-center">
          <span className="inline-flex items-center rounded-full border border-blue-100 bg-blue-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-brand-blue">
            Help Center
          </span>
          <h1 className="mt-4 font-display text-3xl font-extrabold text-navy sm:text-4xl">
            Frequently Asked Questions
          </h1>
          <p className="mt-3 text-sm text-ink-muted sm:text-base">
            Clear answers about internships, unpaid participation, task reviews, Razorpay
            certificate payments, and public verification.
          </p>

          <div className="relative mx-auto mt-7 max-w-xl">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-ink-subtle" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions (e.g., stipend, Razorpay, revoked, GitHub)…"
              aria-label="Search FAQs"
              className="input-field h-12 pl-11"
            />
          </div>

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={cn(
                  'rounded-full px-3.5 py-1.5 text-xs font-semibold transition',
                  activeCategory === cat
                    ? 'bg-navy text-white shadow-sm'
                    : 'border border-slate-200 bg-surface text-ink-muted hover:border-navy-200 hover:text-navy'
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="container-app mt-10 max-w-4xl">
        {filtered.length > 0 ? (
          <Accordion items={filtered} defaultOpenIndex={0} />
        ) : (
          <div className="card-surface p-10 text-center">
            <p className="text-base font-bold text-navy">No matching questions</p>
            <p className="mt-1 text-sm text-ink-muted">
              Try a different keyword or select “All” categories.
            </p>
          </div>
        )}

        <div className="card-surface mt-12 flex flex-col items-center justify-between gap-4 p-6 text-center sm:flex-row sm:p-8 sm:text-left">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-brand-blue">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-navy sm:text-lg">Still have a question?</h2>
              <p className="mt-0.5 text-sm text-ink-muted">
                Reach out to INTERNIQO support with your inquiry or certificate ID.
              </p>
            </div>
          </div>
          <Link
            to="/contact"
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-brand-blue px-5 text-sm font-semibold text-white transition hover:bg-brand-blue-dark"
          >
            Contact Support
          </Link>
        </div>
      </section>
    </div>
  );
}
