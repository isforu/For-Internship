import { useEffect, useMemo, useState } from 'react';
import { Search, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchAdminStudents, toggleStudentStatusApi } from '../../services/adminService';
import { formatDate } from '../../utils/formatters';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { PageLoader } from '../../components/common/Skeletons';
import { EmptyState, ErrorState } from '../../components/common/States';

export function AdminStudentsPage() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminStudents(1, 50);
      setStudents(res.data || []);
    } catch (err) {
      setError(err.userMessage || 'Unable to load students.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.fullName?.toLowerCase().includes(q) ||
        s.email?.toLowerCase().includes(q) ||
        s.college?.toLowerCase().includes(q)
    );
  }, [students, search]);

  const handleToggle = async (student) => {
    try {
      const res = await toggleStudentStatusApi(student._id, !student.isActive);
      setStudents((prev) => prev.map((s) => (s._id === student._id ? res.data : s)));
      toast.success(`Student ${res.data.isActive ? 'activated' : 'deactivated'}.`);
    } catch (err) {
      toast.error(err.userMessage || 'Could not update student status.');
    }
  };

  if (loading) return <PageLoader />;
  if (error) return <ErrorState description={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy sm:text-3xl">Students</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Manage registered student accounts and active session access.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, or college…"
            className="input-field pl-10"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Users} title="No students found" description="Try adjusting your search query." />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-slate-100 bg-surface text-xs font-semibold uppercase tracking-wider text-ink-subtle">
              <tr>
                <th className="px-5 py-3.5">Student</th>
                <th className="px-5 py-3.5">College / Branch</th>
                <th className="px-5 py-3.5">Joined</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((student) => (
                <tr key={student._id} className="hover:bg-surface/60">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-navy">{student.fullName}</p>
                    <p className="text-xs text-ink-muted">{student.email}</p>
                  </td>
                  <td className="px-5 py-4 text-xs text-ink-muted">
                    <p className="font-medium text-ink">{student.college || '—'}</p>
                    <p>{student.branch || '—'} {student.graduationYear ? `· ${student.graduationYear}` : ''}</p>
                  </td>
                  <td className="px-5 py-4 text-xs text-ink-muted">{formatDate(student.createdAt)}</td>
                  <td className="px-5 py-4">
                    <Badge variant={student.isActive ? 'success' : 'danger'} dot>
                      {student.isActive ? 'Active' : 'Deactivated'}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Button
                      size="sm"
                      variant={student.isActive ? 'secondary' : 'primary'}
                      onClick={() => handleToggle(student)}
                    >
                      {student.isActive ? 'Deactivate' : 'Activate'}
                    </Button>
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
