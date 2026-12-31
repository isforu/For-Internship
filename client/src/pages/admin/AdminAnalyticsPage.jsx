import { useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { fetchAdminAnalytics } from '../../services/adminService';
import { PageLoader } from '../../components/common/Skeletons';
import { ErrorState } from '../../components/common/States';

const RANGES = [
  { label: '7 Days', value: 7 },
  { label: '30 Days', value: 30 },
  { label: '90 Days', value: 90 },
  { label: '1 Year', value: 365 },
];

export function AdminAnalyticsPage() {
  const [days, setDays] = useState(90);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async (rangeDays) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminAnalytics(rangeDays);
      setData(res);
    } catch (err) {
      setError(err.userMessage || 'Unable to load analytics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(days);
  }, [days]);

  if (loading) return <PageLoader />;
  if (error) return <ErrorState description={error} onRetry={() => load(days)} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy sm:text-3xl">Analytics</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Real-time MongoDB aggregations for registrations, enrollments, reviews, payments, and
            certificates.
          </p>
        </div>

        <div className="flex gap-1.5 rounded-xl border border-slate-200 bg-white p-1">
          {RANGES.map((r) => (
            <button
              key={r.value}
              type="button"
              onClick={() => setDays(r.value)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                days === r.value ? 'bg-navy text-white shadow-sm' : 'text-ink-muted hover:text-navy'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Registrations trend */}
        <div className="card-surface p-6">
          <h2 className="mb-4 text-base font-bold text-navy">Student Registration Trend</h2>
          {data?.registrations?.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.registrations}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#697386' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#697386' }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="students" stroke="#3867E8" fill="#3867E8" fillOpacity={0.18} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-14 text-center text-sm text-ink-muted">No registration records in this range.</p>
          )}
        </div>

        {/* Enrollments by domain */}
        <div className="card-surface p-6">
          <h2 className="mb-4 text-base font-bold text-navy">Enrollments by Domain</h2>
          {data?.enrollmentsByDomain?.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.enrollmentsByDomain}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="domain" tick={{ fontSize: 10, fill: '#697386' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#697386' }} />
                  <Tooltip />
                  <Bar dataKey="enrollments" fill="#142D5C" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-14 text-center text-sm text-ink-muted">No enrollments in this range.</p>
          )}
        </div>

        {/* Payment totals */}
        <div className="card-surface p-6">
          <h2 className="mb-4 text-base font-bold text-navy">Payment Volume (INR) by Status</h2>
          {data?.paymentsByStatus?.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.paymentsByStatus}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="status" tick={{ fontSize: 11, fill: '#697386' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#697386' }} />
                  <Tooltip />
                  <Bar dataKey="totalInr" fill="#16A34A" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-14 text-center text-sm text-ink-muted">No payment records yet.</p>
          )}
        </div>

        {/* Certificate issuance trend */}
        <div className="card-surface p-6">
          <h2 className="mb-4 text-base font-bold text-navy">Certificate Issuance Trend</h2>
          {data?.certificates?.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.certificates}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#697386' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#697386' }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="issued" stroke="#7C5CE7" fill="#7C5CE7" fillOpacity={0.2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-14 text-center text-sm text-ink-muted">No certificates issued in this range.</p>
          )}
        </div>
      </div>
    </div>
  );
}
