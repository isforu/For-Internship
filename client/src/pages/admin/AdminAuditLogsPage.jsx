import { useEffect, useMemo, useState } from 'react';
import { Activity, Search } from 'lucide-react';
import { fetchAuditLogs } from '../../services/adminService';
import { Badge } from '../../components/common/Badge';
import { PageLoader } from '../../components/common/Skeletons';
import { EmptyState, ErrorState } from '../../components/common/States';

export function AdminAuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAuditLogs(150);
      setLogs(data);
    } catch (err) {
      setError(err.userMessage || 'Unable to load audit logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return logs;
    return logs.filter(
      (l) =>
        l.action?.toLowerCase().includes(q) ||
        l.entityType?.toLowerCase().includes(q) ||
        l.actorId?.email?.toLowerCase().includes(q)
    );
  }, [logs, search]);

  if (loading) return <PageLoader />;
  if (error) return <ErrorState description={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy sm:text-3xl">Audit Logs</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Immutable record of authentication events, reviews, payments, certificate issuance, and
            revocations.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by action, entity, or actor…"
            className="input-field pl-10"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Activity} title="No audit logs found" description="System activity logs will appear here." />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-xs sm:text-sm">
            <thead className="border-b border-slate-100 bg-surface text-xs font-semibold uppercase tracking-wider text-ink-subtle">
              <tr>
                <th className="px-5 py-3.5">Timestamp</th>
                <th className="px-5 py-3.5">Action</th>
                <th className="px-5 py-3.5">Actor</th>
                <th className="px-5 py-3.5">Entity</th>
                <th className="px-5 py-3.5">Metadata</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((log) => (
                <tr key={log._id} className="hover:bg-surface/60">
                  <td className="px-5 py-3.5 font-mono text-[11px] text-ink-muted">
                    {new Date(log.timestamp).toLocaleString('en-IN')}
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant="navy">{log.action}</Badge>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-ink">
                    {log.actorId ? (
                      <>
                        <div className="font-semibold text-navy">{log.actorId.fullName}</div>
                        <div className="text-ink-subtle">{log.actorId.email}</div>
                      </>
                    ) : (
                      <span className="text-ink-subtle">System / Webhook</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-ink-muted">
                    {log.entityType}
                  </td>
                  <td className="max-w-xs truncate px-5 py-3.5 font-mono text-[11px] text-ink-muted">
                    {JSON.stringify(log.metadata || {})}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
