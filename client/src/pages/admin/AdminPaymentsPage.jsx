import { useEffect, useState } from 'react';
import { CreditCard, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchAdminPayments, refundPaymentApi } from '../../services/adminService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { PageLoader } from '../../components/common/Skeletons';
import { EmptyState, ErrorState } from '../../components/common/States';

const PAYMENT_BADGE = {
  Paid: 'success',
  Created: 'blue',
  Pending: 'warning',
  Failed: 'danger',
  Refunded: 'purple',
};

const FILTERS = ['All', 'Paid', 'Created', 'Pending', 'Failed', 'Refunded'];

export function AdminPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [refundTarget, setRefundTarget] = useState(null);
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async (status = statusFilter) => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminPayments(status);
      setPayments(data);
    } catch (err) {
      setError(err.userMessage || 'Unable to load payment records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(statusFilter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const handleRefund = async () => {
    if (reason.trim().length < 5) {
      toast.error('Enter a refund reason (at least 5 characters).');
      return;
    }
    try {
      await refundPaymentApi(refundTarget._id, reason.trim());
      toast.success('Payment refunded and logged.');
      setRefundTarget(null);
      setReason('');
      await load(statusFilter);
    } catch (err) {
      toast.error(err.userMessage || 'Refund failed.');
    }
  };

  if (loading) return <PageLoader />;
  if (error) return <ErrorState description={error} onRetry={() => load(statusFilter)} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-navy sm:text-3xl">
          Payment Verification
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Inspect Razorpay orders, verified payment IDs, webhook statuses, and process authorized
          refunds.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setStatusFilter(f)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              statusFilter === f ? 'bg-navy text-white' : 'border border-slate-200 bg-white text-ink-muted'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {payments.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No payment transactions"
          description="Certificate fee orders and verified payments will appear here."
        />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="border-b border-slate-100 bg-surface text-xs font-semibold uppercase tracking-wider text-ink-subtle">
              <tr>
                <th className="px-5 py-3.5">Student</th>
                <th className="px-5 py-3.5">Internship</th>
                <th className="px-5 py-3.5">Amount</th>
                <th className="px-5 py-3.5">Razorpay IDs</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payments.map((pay) => (
                <tr key={pay._id} className="hover:bg-surface/60">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-navy">{pay.studentId?.fullName}</p>
                    <p className="text-xs text-ink-muted">{pay.studentId?.email}</p>
                  </td>
                  <td className="px-5 py-4 font-medium text-ink">
                    {pay.internshipId?.title}
                  </td>
                  <td className="px-5 py-4 font-bold text-navy">
                    {formatCurrency(pay.amount / 100)}
                  </td>
                  <td className="px-5 py-4 font-mono text-xs text-ink-muted">
                    <div>Order: {pay.razorpayOrderId}</div>
                    {pay.razorpayPaymentId && (
                      <div className="text-emerald-700">Pay: {pay.razorpayPaymentId}</div>
                    )}
                    <div className="font-sans text-[11px] text-ink-subtle">
                      Sig Verified: {pay.razorpaySignatureVerified ? 'Yes' : 'No'} · {formatDate(pay.createdAt)}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <Badge variant={PAYMENT_BADGE[pay.status] || 'neutral'} dot>
                      {pay.status}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 text-right">
                    {pay.status === 'Paid' ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setRefundTarget(pay);
                          setReason('');
                        }}
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Refund
                      </Button>
                    ) : (
                      <span className="text-xs text-ink-subtle">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={Boolean(refundTarget)}
        onClose={() => setRefundTarget(null)}
        title="Process Authorized Refund"
        subtitle={refundTarget ? `${refundTarget.razorpayOrderId} · ${formatCurrency(refundTarget.amount / 100)}` : ''}
      >
        <div className="space-y-4">
          <p className="text-sm text-ink-muted">
            Provide a clear reason for refunding this verified transaction. This action is recorded
            in the audit log.
          </p>
          <textarea
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g., Duplicate payment verified via Razorpay dashboard."
            className="input-field"
          />
          <div className="flex justify-end gap-2.5">
            <Button variant="secondary" onClick={() => setRefundTarget(null)}>Cancel</Button>
            <Button variant="danger" onClick={handleRefund}>Confirm Refund</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
