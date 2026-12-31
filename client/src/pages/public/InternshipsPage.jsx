import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Filter,
  Info,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { fetchInternships } from '../../services/publicService';
import {
  DIFFICULTY_LEVELS,
  DURATION_OPTIONS,
  INTERNSHIP_DOMAINS,
} from '../../utils/constants';
import { InternshipCard } from '../../components/common/InternshipCard';
import { InternshipCardSkeleton } from '../../components/common/Skeletons';
import { DemoBanner, EmptyState, ErrorState } from '../../components/common/States';
import { Button } from '../../components/common/Button';

export function InternshipsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    domain: searchParams.get('domain') || 'All',
    difficulty: searchParams.get('difficulty') || 'All',
    duration: searchParams.get('duration') || 'All',
    enrollmentStatus: searchParams.get('status') || 'All',
    sort: searchParams.get('sort') || 'newest',
    page: Number(searchParams.get('page')) || 1,
  });

  const [internships, setInternships] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 6, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isDemo, setIsDemo] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync URL query params into state when navigating from navbar/domain links
  useEffect(() => {
    const domainParam = searchParams.get('domain') || 'All';
    const searchParam = searchParams.get('search') || '';
    setSearchInput(searchParam);
    setFilters((prev) => ({
      ...prev,
      domain: domainParam,
      search: searchParam,
      difficulty: searchParams.get('difficulty') || 'All',
      duration: searchParams.get('duration') || 'All',
      enrollmentStatus: searchParams.get('status') || 'All',
      sort: searchParams.get('sort') || 'newest',
      page: Number(searchParams.get('page')) || 1,
    }));
  }, [searchParams]);

  // Debounce search text input
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== filters.search) {
        updateQuery({ search: searchInput, page: 1 });
      }
    }, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const updateQuery = useCallback(
    (patch) => {
      const next = { ...filters, ...patch };
      const params = new URLSearchParams();
      if (next.search.trim()) params.set('search', next.search.trim());
      if (next.domain && next.domain !== 'All') params.set('domain', next.domain);
      if (next.difficulty && next.difficulty !== 'All') params.set('difficulty', next.difficulty);
      if (next.duration && next.duration !== 'All') params.set('duration', next.duration);
      if (next.enrollmentStatus && next.enrollmentStatus !== 'All') {
        params.set('status', next.enrollmentStatus);
      }
      if (next.sort && next.sort !== 'newest') params.set('sort', next.sort);
      if (next.page && next.page > 1) params.set('page', String(next.page));
      setSearchParams(params, { replace: true });
    },
    [filters, setSearchParams]
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchInternships({
        search: filters.search,
        domain: filters.domain === 'All' ? '' : filters.domain,
        difficulty: filters.difficulty === 'All' ? '' : filters.difficulty,
        duration: filters.duration === 'All' ? '' : filters.duration,
        enrollmentStatus: filters.enrollmentStatus === 'All' ? '' : filters.enrollmentStatus,
        sort: filters.sort,
        page: filters.page,
        limit: 6,
      });
      setInternships(res.data);
      setPagination(res.pagination);
      setIsDemo(res.source === 'demo');
    } catch {
      setError('Unable to load internship programs right now. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const clearAllFilters = () => {
    setSearchInput('');
    setSearchParams({}, { replace: true });
  };

  const activeFilterChips = [];
  if (filters.search) activeFilterChips.push({ key: 'search', label: `Search: "${filters.search}"` });
  if (filters.domain !== 'All') activeFilterChips.push({ key: 'domain', label: filters.domain });
  if (filters.difficulty !== 'All') activeFilterChips.push({ key: 'difficulty', label: filters.difficulty });
  if (filters.duration !== 'All') activeFilterChips.push({ key: 'duration', label: filters.duration });
  if (filters.enrollmentStatus !== 'All') {
    activeFilterChips.push({ key: 'enrollmentStatus', label: `Status: ${filters.enrollmentStatus}` });
  }

  return (
    <div className="min-h-screen bg-surface pb-20">
      {/* Header banner */}
      <section className="border-b border-slate-200/80 bg-white py-12 sm:py-14">
        <div className="container-app">
          <div className="max-w-3xl">
            <span className="inline-flex items-center rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-blue">
              Internship Catalog
            </span>
            <h1 className="mt-3 font-display text-3xl font-extrabold text-navy sm:text-4xl">
              Explore Practical Internships
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-muted sm:text-base">
              Filter by domain, duration, and difficulty. Every program lists required skills, task
              count, enrollment status, and the post-completion certificate fee upfront.
            </p>
          </div>

          <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3 text-xs text-navy sm:items-center sm:text-sm">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-blue sm:mt-0" />
            <p>
              <strong>Disclosure:</strong> All internships are <strong>unpaid</strong> (no stipend).
              A mandatory certificate fee applies only after completing all required tasks and is
              subject to admin approval before certificate issuance.
            </p>
          </div>
        </div>
      </section>

      <div className="container-app mt-8">
        <DemoBanner visible={isDemo} context="internship listings" />

        {/* Search & Filter toolbar */}
        <div className="card-surface mt-5 p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            {/* Search input */}
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-ink-subtle" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by title, skill (e.g., React, Python, SQL), or domain…"
                aria-label="Search internships"
                className="input-field pl-10 pr-9"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    updateQuery({ search: '', page: 1 });
                  }}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-subtle hover:text-navy"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Sort + mobile toggle */}
            <div className="flex items-center gap-2.5">
              <select
                value={filters.sort}
                onChange={(e) => updateQuery({ sort: e.target.value, page: 1 })}
                aria-label="Sort internships"
                className="input-field w-full sm:w-48"
              >
                <option value="newest">Sort: Newest</option>
                <option value="fee_asc">Fee: Low to High</option>
                <option value="fee_desc">Fee: High to Low</option>
                <option value="duration_asc">Duration: Shortest</option>
                <option value="tasks_desc">Tasks: Most Projects</option>
              </select>

              <button
                type="button"
                onClick={() => setMobileFiltersOpen((v) => !v)}
                className="inline-flex h-[42px] shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-navy transition hover:bg-slate-50 lg:hidden"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
              </button>
            </div>
          </div>

          {/* Filter dropdowns */}
          <div
            className={`${
              mobileFiltersOpen ? 'grid' : 'hidden'
            } mt-4 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid lg:grid-cols-4`}
          >
            <div>
              <label htmlFor="filter-domain" className="mb-1 block text-xs font-semibold text-ink-muted">
                Domain
              </label>
              <select
                id="filter-domain"
                value={filters.domain}
                onChange={(e) => updateQuery({ domain: e.target.value, page: 1 })}
                className="input-field"
              >
                <option value="All">All Domains</option>
                {INTERNSHIP_DOMAINS.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-difficulty" className="mb-1 block text-xs font-semibold text-ink-muted">
                Difficulty
              </label>
              <select
                id="filter-difficulty"
                value={filters.difficulty}
                onChange={(e) => updateQuery({ difficulty: e.target.value, page: 1 })}
                className="input-field"
              >
                <option value="All">All Levels</option>
                {DIFFICULTY_LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-duration" className="mb-1 block text-xs font-semibold text-ink-muted">
                Duration
              </label>
              <select
                id="filter-duration"
                value={filters.duration}
                onChange={(e) => updateQuery({ duration: e.target.value, page: 1 })}
                className="input-field"
              >
                <option value="All">Any Duration</option>
                {DURATION_OPTIONS.map((dur) => (
                  <option key={dur} value={dur}>
                    {dur}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-status" className="mb-1 block text-xs font-semibold text-ink-muted">
                Enrollment Status
              </label>
              <select
                id="filter-status"
                value={filters.enrollmentStatus}
                onChange={(e) => updateQuery({ enrollmentStatus: e.target.value, page: 1 })}
                className="input-field"
              >
                <option value="All">All Statuses</option>
                <option value="Open">Enrollment Open</option>
                <option value="Closed">Enrollment Closed</option>
              </select>
            </div>
          </div>

          {/* Active filter chips */}
          {activeFilterChips.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
              <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted">
                <Filter className="h-3.5 w-3.5" />
                Active:
              </span>
              {activeFilterChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => {
                    if (chip.key === 'search') setSearchInput('');
                    updateQuery({
                      [chip.key]: chip.key === 'search' ? '' : 'All',
                      page: 1,
                    });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold text-navy transition hover:bg-navy-100"
                >
                  {chip.label}
                  <X className="h-3 w-3" />
                </button>
              ))}
              <button
                type="button"
                onClick={clearAllFilters}
                className="ml-auto text-xs font-semibold text-brand-blue hover:underline"
              >
                Clear All
              </button>
            </div>
          )}
        </div>

        {/* Result count */}
        <div className="mt-6 flex items-center justify-between text-sm text-ink-muted">
          <p>
            {loading
              ? 'Loading programs…'
              : `Showing ${internships.length} of ${pagination.total} internship${
                  pagination.total === 1 ? '' : 's'
                }`}
          </p>
        </div>

        {/* Grid / States */}
        <div className="mt-4">
          {error ? (
            <ErrorState description={error} onRetry={loadData} />
          ) : loading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <InternshipCardSkeleton key={idx} />
              ))}
            </div>
          ) : internships.length === 0 ? (
            <EmptyState
              title="No matching internships found"
              description="Try clearing a filter or broadening your search term to explore all open programs."
              actionLabel="Reset All Filters"
              onAction={clearAllFilters}
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {internships.map((internship) => (
                <InternshipCard key={internship._id} internship={internship} />
              ))}
            </div>
          )}
        </div>

        {/* Pagination */}
        {!loading && !error && pagination.totalPages > 1 && (
          <nav
            aria-label="Pagination"
            className="mt-10 flex items-center justify-center gap-2"
          >
            <Button
              variant="secondary"
              size="sm"
              disabled={pagination.page <= 1}
              onClick={() => updateQuery({ page: pagination.page - 1 })}
            >
              <ChevronLeft className="h-4 w-4" />
              Prev
            </Button>
            {Array.from({ length: pagination.totalPages }).map((_, idx) => {
              const p = idx + 1;
              const active = p === pagination.page;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => updateQuery({ page: p })}
                  className={`h-9 w-9 rounded-lg text-xs font-semibold transition ${
                    active
                      ? 'bg-navy text-white shadow-sm'
                      : 'border border-slate-200 bg-white text-ink hover:bg-navy-50'
                  }`}
                >
                  {p}
                </button>
              );
            })}
            <Button
              variant="secondary"
              size="sm"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => updateQuery({ page: pagination.page + 1 })}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </nav>
        )}
      </div>
    </div>
  );
}
