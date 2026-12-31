import { useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  fetchNotificationsApi,
  markAllNotificationsReadApi,
  markNotificationReadApi,
} from '../../services/studentService';
import { formatDate } from '../../utils/formatters';
import { Button } from '../../components/common/Button';
import { PageLoader } from '../../components/common/Skeletons';
import { EmptyState, ErrorState } from '../../components/common/States';

export function StudentNotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchNotificationsApi();
      setNotifications(res.data || []);
    } catch (err) {
      setError(err.userMessage || 'Unable to load notifications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await markNotificationReadApi(id);
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    } catch {
      toast.error('Could not update notification.');
    }
  };

  const handleMarkAll = async () => {
    try {
      await markAllNotificationsReadApi();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      toast.success('All notifications marked as read.');
    } catch {
      toast.error('Could not mark all notifications as read.');
    }
  };

  if (loading) return <PageLoader />;
  if (error) return <ErrorState description={error} onRetry={load} />;

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy sm:text-3xl">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {unreadCount > 0 ? `${unreadCount} unread update(s).` : 'All caught up.'}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="secondary" size="sm" onClick={handleMarkAll}>
            <CheckCheck className="h-4 w-4" />
            Mark All Read
          </Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications yet"
          description="Enrollment confirmations, review feedback, payment updates, and certificate alerts appear here."
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((note) => (
            <div
              key={note._id}
              className={`card-surface flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-start ${
                !note.isRead ? 'border-blue-200 bg-blue-50/40' : ''
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  {!note.isRead && <span className="h-2 w-2 rounded-full bg-brand-blue" />}
                  <h2 className="text-sm font-bold text-navy sm:text-base">{note.title}</h2>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted sm:text-sm">
                  {note.message}
                </p>
                <p className="mt-2 text-[11px] text-ink-subtle">{formatDate(note.createdAt)}</p>
              </div>
              {!note.isRead && (
                <Button variant="ghost" size="sm" onClick={() => handleMarkRead(note._id)}>
                  Mark Read
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
