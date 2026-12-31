import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Award,
  Bell,
  Briefcase,
  Compass,
  CreditCard,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  Send,
  Settings,
  User,
  X,
} from 'lucide-react';
import { Logo } from '../common/Logo';
import { cn } from '../../utils/formatters';
import { logoutUser } from '../../features/authSlice';
import { fetchNotificationsApi } from '../../services/studentService';

const SIDEBAR_ITEMS = [
  { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/internships', label: 'Explore Internships', icon: Compass, external: true },
  { to: '/student/internships', label: 'My Internships', icon: Briefcase },
  { to: '/student/tasks', label: 'My Tasks', icon: ListChecks },
  { to: '/student/submissions', label: 'Submissions', icon: Send },
  { to: '/student/payments', label: 'Payments', icon: CreditCard },
  { to: '/student/certificates', label: 'Certificates', icon: Award },
  { to: '/student/notifications', label: 'Notifications', icon: Bell, badgeKey: 'unread' },
  { to: '/student/profile', label: 'My Profile', icon: User },
  { to: '/student/settings', label: 'Settings', icon: Settings },
];

export function StudentLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setDrawerOpen(false);
    fetchNotificationsApi()
      .then((res) => setUnreadCount(res.unreadCount || 0))
      .catch(() => {});
  }, [location.pathname]);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/login');
  };

  const initials = (user?.fullName || 'S')
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  const renderNav = () => (
    <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Student Portal Navigation">
      {SIDEBAR_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                isActive && !item.external
                  ? 'bg-navy text-white shadow-sm'
                  : 'text-ink-muted hover:bg-navy-50 hover:text-navy'
              )
            }
          >
            <span className="flex items-center gap-3">
              <Icon className="h-4.5 w-4.5 shrink-0" />
              <span>{item.label}</span>
            </span>
            {item.badgeKey === 'unread' && unreadCount > 0 && (
              <span className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-brand-blue px-1.5 py-0.5 text-[10px] font-bold text-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-surface text-ink">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-slate-200/80 bg-white lg:flex">
        <div className="flex h-[70px] items-center border-b border-slate-100 px-5">
          <Logo />
        </div>
        {renderNav()}
        <div className="border-t border-slate-100 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-status-danger transition hover:bg-red-50"
          >
            <LogOut className="h-4.5 w-4.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="absolute inset-0 bg-navy-900/50 backdrop-blur-[1px]"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col bg-white shadow-elevated">
            <div className="flex h-[70px] items-center justify-between border-b border-slate-100 px-4">
              <Logo />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close sidebar"
                className="rounded-lg p-1.5 text-ink-muted hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNav()}
            <div className="border-t border-slate-100 p-3">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-status-danger hover:bg-red-50"
              >
                <LogOut className="h-4.5 w-4.5" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-[70px] items-center justify-between gap-4 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open sidebar"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-navy hover:bg-slate-50 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                Student Portal
              </p>
              <p className="truncate text-sm font-bold text-navy sm:text-base">
                {user?.fullName || 'Student'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/student/notifications"
              aria-label="Notifications"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-navy transition hover:bg-navy-50"
            >
              <Bell className="h-4.5 w-4.5" />
              {unreadCount > 0 && (
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-brand-blue" />
              )}
            </Link>
            <Link
              to="/student/profile"
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-surface py-1.5 pl-1.5 pr-3 transition hover:border-navy-200"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-navy text-xs font-bold text-white">
                {initials}
              </span>
              <span className="hidden text-xs font-semibold text-navy sm:inline">Profile</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
