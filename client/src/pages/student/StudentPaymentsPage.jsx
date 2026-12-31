import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { AlertTriangle, CheckCircle2, CreditCard, IndianRupee, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  createPaymentOrderApi,
  fetchStudentInternships,
  fetchStudentPayments,
  loadRazorpayScript,
  verifyPaymentApi,
} from '../../services/studentService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { PageLoader } from '../../components/common/Skeletons';
import { EmptyState, ErrorState } from '../../components/common/States';

const PAYMENT_BADGE = {
  Paid: 'success',
  Created: 'blue',
  Pending: 'warning',
  Failed: 'danger',
  Refunded: 'purple',
};

export function StudentPaymentsPage() {
  const { user } = useSelector((state) => state.auth);
  const [applications, setApplications] = useState([]);
  const [payments, setPayments] = useState([]);
  const [payingId, setPayingId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [apps, pays] = await Promise.all([
        fetchStudentInternships(),
        fetchStudentPayments(),
      ]);
      setApplications(apps);
      setPayments(pays);
    } catch (err) {
      setError(err.userMessage || 'Unable to load payment records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const paidInternshipIds = new Set(
    payments.filter((p) => p.status === 'Paid').map((p) => String(p.internshipId?._id || p.internshipId))
  );

  const payableApps = applications.filter(
    (app) => app.status === 'Completed' && !paidInternshipIds.has(String(app.internshipId?._id))
  );

  const handlePayNow = async (app) => {
    const internshipId = app.internshipId?._id;
    setPayingId(internshipId);
    try {
      const orderRes = await createPaymentOrderApi(internshipId);
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        toast.error('Unable to load Razorpay Checkout SDK. Check your internet connection.');
        return;
      }

      const options = {
        key: orderRes.order.keyId,
        amount: orderRes.order.amount,
        currency: orderRes.order.currency,
        name: 'INTERNIQO',
        description: `Certificate Fee — ${app.internshipId?.title}`,
        order_id: orderRes.order.id,
        prefill: {
          name: user?.fullName || '',
          email: user?.email || '',
          contact: user?.phone || '',
        },
        theme: { color: '#142D5C' },
        handler: async (response) => {
          try {
            await verifyPaymentApi({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            toast.success('Payment verified! Pending final admin approval for certificate issuance.');
            await load();
          } catch (verifyErr) {
            toast.error(verifyErr.userMessage || 'Payment signature verification failed.');
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', () => {
        toast.error('Payment failed or was cancelled.');
      });
      rzp.open();
    } catch (err) {
      toast.error(err.userMessage || 'Could not initiate payment order.');
    } finally {
      setPayingId('');
    }
  };

  if (loading) return <PageLoader />;
  if (error) return <ErrorState description={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-navy sm:text-3xl">Payments</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Pay disclosed mandatory certificate fees after internship completion and inspect verified
          Razorpay transaction history.
        </p>
      </div>

      <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-xs text-amber-950 sm:text-sm">
        <AlertTriangle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-amber-600" />
        <p>
          <strong>Important:</strong> Successful payment alone does not guarantee certificate
          issuance. An authorized administrator must review and approve issuance after verifying
          completion and payment.
        </p>
      </div>

      {/* Eligible / Payable Completed Internships */}
      {payableApps.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-bold text-navy">Eligible for Certificate Fee Payment</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {payableApps.map((app) => (
              <div key={app._id} className="card-surface border-emerald-200 p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Badge variant="success" dot>Completed</Badge>
                    <h3 className="mt-2 text-base font-bold text-navy">{app.internshipId?.title}</h3>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      Completed on {formatDate(app.completedAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] font-semibold uppercase text-ink-subtle">Fee</p>
                    <p className="font-display text-2xl font-extrabold text-navy">
                      {formatCurrency(app.certificateFeeSnapshot)}
                    </p>
                  </div>
                </div>
                <Button
                  className="mt-4 w-full"
                  disabled={payingId === app.internshipId?._id}
                  onClick={() => handlePayNow(app)}
                >
                  <CreditCard className="h-4 w-4" />
                  {payingId === app.internshipId?._id ? 'Opening Checkout…' : 'Pay Certificate Fee'}
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Payment History Table */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold text-navy">Payment History</h2>
        {payments.length === 0 ? (
          <EmptyState
            icon={IndianRupee}
            title="No transactions yet"
            description="Once you complete all mandatory tasks in an internship, certificate fee payment unlocks here."
          />
        ) : (
          <div className="card-surface overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-slate-100 bg-surface text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                <tr>
                  <th className="px-5 py-3.5">Internship</th>
                  <th className="px-5 py-3.5">Amount</th>
                  <th className="px-5 py-3.5">Order / Payment ID</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((pay) => (
                  <tr key={pay._id} className="hover:bg-surface/60">
                    <td className="px-5 py-4 font-semibold text-navy">
                      {pay.internshipId?.title || 'Internship'}
                    </td>
                    <td className="px-5 py-4 font-bold text-navy">
                      {formatCurrency(pay.amount / 100)}
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-ink-muted">
                      <div>{pay.razorpayOrderId}</div>
                      {pay.razorpayPaymentId && (
                        <div className="text-emerald-700">{pay.razorpayPaymentId}</div>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant={PAYMENT_BADGE[pay.status] || 'neutral'} dot>
                        {pay.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-xs text-ink-muted">
                      {formatDate(pay.verifiedAt || pay.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 text-xs text-ink-subtle">
        <ShieldCheck className="h-4 w-4 text-status-success" />
        <span>
          All payments are processed securely via Razorpay with server-side signature & webhook
          verification. Card details are never stored on INTERNIQO servers.
        </span>
      </div>

      {paidInternshipIds.size > 0 && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
          <CheckCircle2 className="h-4 w-4 text-status-success" />
          <span>Verified payment records are automatically matched for admin certificate approval.</span>
        </div>
      )}
    </div>
  );
}
