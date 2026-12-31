import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  FileSpreadsheet,
  IndianRupee,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { fetchAdminAnalytics, fetchAdminDashboard } from '../../services/adminService';
import { formatCurrency } from '../../utils/formatters';
import { PageLoader } from '../../components/common/Skeletons';
import { ErrorState } from '../../components/common/States';

export function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [dash, chart] = await Promise.all([
        fetchAdminDashboard(),
        fetchAdminAnalytics(90),
      ]);
      setStats(dash.stats);
      setAnalytics(chart);
    } catch (err) {
      setError(err.userMessage || 'Unable to load admin dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <PageLoader />;
  if (error) return <ErrorState description={error} onRetry={load} />;

  const metricCards = [
    { label: 'Total Students', value: stats?.totalStudents ?? 0, icon: Users, tone: 'bg-navy-50 text-navy' },
    { label: 'Total Internships', value: stats?.totalInternships ?? 0, icon: Briefcase, tone: 'bg-blue-50 text-brand-blue' },
    { label: 'Active Internships', value: stats?.activeInternships ?? 0, icon: Briefcase, tone: 'bg-emerald-50 text-status-success' },
    { label: 'Total Enrollments', value: stats?.totalEnrollments ?? 0, icon: FileSpreadsheet, tone: 'bg-purple-50 text-brand-purple' },
    { label: 'Pending Reviews', value: stats?.pendingReviews ?? 0, icon: ClipboardCheck, tone: 'bg-amber-50 text-amber-700' },
    { label: 'Approved Submissions', value: stats?.approvedSubmissions ?? 0, icon: CheckCircle2, tone: 'bg-emerald-50 text-status-success' },
    { label: 'Successful Payments', value: stats?.successfulPayments ?? 0, icon: CreditCard, tone: 'bg-blue-50 text-brand-blue' },
    { label: 'Verified Revenue', value: formatCurrency(stats?.totalRevenueInr ?? 0), icon: IndianRupee, tone: 'bg-emerald-50 text-status-success' },
    { label: 'Certificates Issued', value: stats?.certificatesIssued ?? 0, icon: Award, tone: 'bg-purple-50 text-brand-purple' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy sm:text-3xl">
            Platform Overview
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Live MongoDB metrics across students, tracks, reviews, verified payments, and
            certificates.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/submissions"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-brand-blue px-4 text-sm font-semibold text-white hover:bg-brand-blue-dark"
          >
            Review Queue
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/admin/internships"
            className="inline-flex h-10 items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-navy hover:bg-navy-50"
          >
            Manage Internships
          </Link>
        </div>
      </div>

      {/* 9 Real Metric Cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-3">
        {metricCards.map((card) => (
          <div key={card.label} className="card-surface p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-ink-muted">{card.label}</p>
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${card.tone}`}>
                <card.icon className="h-4.5 w-4.5" />
              </span>
            </div>
            <p className="mt-2 font-display text-2xl font-extrabold text-navy sm:text-3xl">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Charts preview */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-surface p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-navy">Enrollments by Domain (90 Days)</h2>
            <Link to="/admin/analytics" className="text-xs font-semibold text-brand-blue hover:underline">
              Full Analytics →
            </Link>
          </div>
          {analytics?.enrollmentsByDomain?.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.enrollmentsByDomain}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="domain" tick={{ fontSize: 11, fill: '#697386' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#697386' }} />
                  <Tooltip />
                  <Bar dataKey="enrollments" fill="#3867E8" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-12 text-center text-sm text-ink-muted">No enrollment records yet.</p>
          )}
        </div>

        <div className="card-surface p-6">
          <h2 className="mb-4 text-base font-bold text-navy">Submissions by Review Status</h2>
          {analytics?.submissionsByStatus?.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.submissionsByStatus}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="status" tick={{ fontSize: 11, fill: '#697386' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#697386' }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#7C5CE7" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-12 text-center text-sm text-ink-muted">No submissions recorded yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
