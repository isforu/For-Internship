import { useEffect, useState } from 'react';
import { Mail } from 'lucide-react';
import { fetchContactMessages } from '../../services/adminService';
import { formatDate } from '../../utils/formatters';
import { Badge } from '../../components/common/Badge';
import { PageLoader } from '../../components/common/Skeletons';
import { EmptyState, ErrorState } from '../../components/common/States';

export function AdminMessagesPage() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchContactMessages();
      setMessages(data);
    } catch (err) {
      setError(err.userMessage || 'Unable to load support inquiries.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <PageLoader />;
  if (error) return <ErrorState description={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-navy sm:text-3xl">
          Contact Inquiries
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Messages submitted through the public Contact Support page.
        </p>
      </div>

      {messages.length === 0 ? (
        <EmptyState icon={Mail} title="No inquiries yet" description="Incoming contact form submissions appear here." />
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <div key={msg._id} className="card-surface p-6">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="blue">{msg.category}</Badge>
                    <Badge variant={msg.status === 'New' ? 'warning' : 'success'}>{msg.status}</Badge>
                  </div>
                  <h2 className="mt-2 text-base font-bold text-navy">{msg.subject}</h2>
                  <p className="text-xs text-ink-muted">
                    From <strong>{msg.fullName}</strong> ({msg.email}) · {formatDate(msg.createdAt)}
                  </p>
                </div>
              </div>
              <p className="mt-3 rounded-xl bg-surface p-4 text-sm leading-relaxed text-ink">
                {msg.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
