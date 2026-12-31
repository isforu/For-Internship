import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { KeyRound, LogOut, ShieldCheck } from 'lucide-react';
import { logoutUser } from '../../features/authSlice';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';

export function StudentSettingsPage() {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/login');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-navy sm:text-3xl">Settings</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Account security, session controls, and platform policy links.
        </p>
      </div>

      <div className="card-surface divide-y divide-slate-100">
        <div className="flex flex-wrap items-center justify-between gap-4 p-6">
          <div>
            <h2 className="text-base font-bold text-navy">Account Status</h2>
            <p className="mt-0.5 text-sm text-ink-muted">{user?.email}</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={user?.isActive ? 'success' : 'danger'} dot>
              {user?.isActive ? 'Active' : 'Inactive'}
            </Badge>
            <Badge variant={user?.isVerified ? 'success' : 'warning'}>
              {user?.isVerified ? 'Verified Email' : 'Pending Verification'}
            </Badge>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 p-6">
          <div className="flex items-start gap-3">
            <KeyRound className="mt-0.5 h-5 w-5 text-brand-blue" />
            <div>
              <h2 className="text-base font-bold text-navy">Password Reset</h2>
              <p className="mt-0.5 text-sm text-ink-muted">
                Request a secure 1-hour reset link to update your account password.
              </p>
            </div>
          </div>
          <Link
            to="/forgot-password"
            className="inline-flex h-10 items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-navy hover:bg-navy-50"
          >
            Reset Password
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 p-6">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 text-status-success" />
            <div>
              <h2 className="text-base font-bold text-navy">Policies & Disclosures</h2>
              <p className="mt-0.5 text-sm text-ink-muted">
                Review our Privacy Policy, Terms & Conditions, and Refund Policy anytime.
              </p>
            </div>
          </div>
          <div className="flex gap-3 text-xs font-semibold text-brand-blue">
            <Link to="/privacy-policy" className="hover:underline">Privacy</Link>
            <Link to="/terms-and-conditions" className="hover:underline">Terms</Link>
            <Link to="/refund-policy" className="hover:underline">Refunds</Link>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 p-6">
          <div>
            <h2 className="text-base font-bold text-navy">Sign Out</h2>
            <p className="mt-0.5 text-sm text-ink-muted">
              Clears your secure HTTP-only authentication cookie on this device.
            </p>
          </div>
          <Button variant="danger" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </div>
    </div>
  );
}
