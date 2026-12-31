import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { fetchCurrentUser } from './features/authSlice';
import { PublicLayout } from './components/layout/PublicLayout';
import { StudentLayout } from './components/layout/StudentLayout';
import { AdminLayout } from './components/layout/AdminLayout';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { PageLoader } from './components/common/Skeletons';
import { ErrorBoundary } from './components/common/ErrorBoundary';

// Public Pages
const HomePage = lazy(() =>
  import('./pages/public/HomePage').then((m) => ({ default: m.HomePage }))
);
const InternshipsPage = lazy(() =>
  import('./pages/public/InternshipsPage').then((m) => ({ default: m.InternshipsPage }))
);
const InternshipDetailPage = lazy(() =>
  import('./pages/public/InternshipDetailPage').then((m) => ({ default: m.InternshipDetailPage }))
);
const AboutPage = lazy(() =>
  import('./pages/public/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const HowItWorksPage = lazy(() =>
  import('./pages/public/HowItWorksPage').then((m) => ({ default: m.HowItWorksPage }))
);
const CertificateVerificationPage = lazy(() =>
  import('./pages/public/CertificateVerificationPage').then((m) => ({
    default: m.CertificateVerificationPage,
  }))
);
const FaqPage = lazy(() =>
  import('./pages/public/FaqPage').then((m) => ({ default: m.FaqPage }))
);
const ContactPage = lazy(() =>
  import('./pages/public/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const PrivacyPolicyPage = lazy(() =>
  import('./pages/public/LegalPages').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const TermsConditionsPage = lazy(() =>
  import('./pages/public/LegalPages').then((m) => ({ default: m.TermsConditionsPage }))
);
const RefundPolicyPage = lazy(() =>
  import('./pages/public/LegalPages').then((m) => ({ default: m.RefundPolicyPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/public/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

// Auth Pages
const LoginPage = lazy(() =>
  import('./pages/auth/AuthPages').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('./pages/auth/AuthPages').then((m) => ({ default: m.RegisterPage }))
);
const ForgotPasswordPage = lazy(() =>
  import('./pages/auth/AuthPages').then((m) => ({ default: m.ForgotPasswordPage }))
);
const ResetPasswordPage = lazy(() =>
  import('./pages/auth/AuthPages').then((m) => ({ default: m.ResetPasswordPage }))
);
const VerifyEmailPage = lazy(() =>
  import('./pages/auth/AuthPages').then((m) => ({ default: m.VerifyEmailPage }))
);

// Student Portal Pages
const StudentDashboardPage = lazy(() =>
  import('./pages/student/StudentDashboardPage').then((m) => ({ default: m.StudentDashboardPage }))
);
const StudentInternshipsPage = lazy(() =>
  import('./pages/student/StudentInternshipsPage').then((m) => ({
    default: m.StudentInternshipsPage,
  }))
);
const StudentTasksPage = lazy(() =>
  import('./pages/student/StudentTasksPage').then((m) => ({ default: m.StudentTasksPage }))
);
const StudentSubmissionsPage = lazy(() =>
  import('./pages/student/StudentSubmissionsPage').then((m) => ({
    default: m.StudentSubmissionsPage,
  }))
);
const StudentPaymentsPage = lazy(() =>
  import('./pages/student/StudentPaymentsPage').then((m) => ({ default: m.StudentPaymentsPage }))
);
const StudentCertificatesPage = lazy(() =>
  import('./pages/student/StudentCertificatesPage').then((m) => ({
    default: m.StudentCertificatesPage,
  }))
);
const StudentNotificationsPage = lazy(() =>
  import('./pages/student/StudentNotificationsPage').then((m) => ({
    default: m.StudentNotificationsPage,
  }))
);
const StudentProfilePage = lazy(() =>
  import('./pages/student/StudentProfilePage').then((m) => ({ default: m.StudentProfilePage }))
);
const StudentSettingsPage = lazy(() =>
  import('./pages/student/StudentSettingsPage').then((m) => ({ default: m.StudentSettingsPage }))
);

// Admin Portal Pages
const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminStudentsPage = lazy(() =>
  import('./pages/admin/AdminStudentsPage').then((m) => ({ default: m.AdminStudentsPage }))
);
const AdminInternshipsPage = lazy(() =>
  import('./pages/admin/AdminInternshipsPage').then((m) => ({ default: m.AdminInternshipsPage }))
);
const AdminApplicationsPage = lazy(() =>
  import('./pages/admin/AdminApplicationsPage').then((m) => ({ default: m.AdminApplicationsPage }))
);
const AdminTasksPage = lazy(() =>
  import('./pages/admin/AdminTasksPage').then((m) => ({ default: m.AdminTasksPage }))
);
const AdminSubmissionsPage = lazy(() =>
  import('./pages/admin/AdminSubmissionsPage').then((m) => ({ default: m.AdminSubmissionsPage }))
);
const AdminPaymentsPage = lazy(() =>
  import('./pages/admin/AdminPaymentsPage').then((m) => ({ default: m.AdminPaymentsPage }))
);
const AdminCertificatesPage = lazy(() =>
  import('./pages/admin/AdminCertificatesPage').then((m) => ({ default: m.AdminCertificatesPage }))
);
const AdminAnalyticsPage = lazy(() =>
  import('./pages/admin/AdminAnalyticsPage').then((m) => ({ default: m.AdminAnalyticsPage }))
);
const AdminAuditLogsPage = lazy(() =>
  import('./pages/admin/AdminAuditLogsPage').then((m) => ({ default: m.AdminAuditLogsPage }))
);
const AdminMessagesPage = lazy(() =>
  import('./pages/admin/AdminMessagesPage').then((m) => ({ default: m.AdminMessagesPage }))
);

export function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchCurrentUser());
  }, [dispatch]);

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3800,
            style: {
              borderRadius: '12px',
              background: '#142D5C',
              color: '#FFFFFF',
              fontSize: '13px',
              fontWeight: 500,
            },
          }}
        />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Public + Auth Routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/internships" element={<InternshipsPage />} />
              <Route path="/internships/:slug" element={<InternshipDetailPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/how-it-works" element={<HowItWorksPage />} />
              <Route path="/verify-certificate" element={<CertificateVerificationPage />} />
              <Route path="/faq" element={<FaqPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
              <Route path="/terms-and-conditions" element={<TermsConditionsPage />} />
              <Route path="/refund-policy" element={<RefundPolicyPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/verify-email" element={<VerifyEmailPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            {/* Protected Student Portal */}
            <Route
              path="/student"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <StudentLayout />
                </ProtectedRoute>
              }
            >
              <Route path="dashboard" element={<StudentDashboardPage />} />
              <Route path="internships" element={<StudentInternshipsPage />} />
              <Route path="tasks" element={<StudentTasksPage />} />
              <Route path="submissions" element={<StudentSubmissionsPage />} />
              <Route path="payments" element={<StudentPaymentsPage />} />
              <Route path="certificates" element={<StudentCertificatesPage />} />
              <Route path="notifications" element={<StudentNotificationsPage />} />
              <Route path="profile" element={<StudentProfilePage />} />
              <Route path="settings" element={<StudentSettingsPage />} />
            </Route>

            {/* Protected Admin Portal */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route path="dashboard" element={<AdminDashboardPage />} />
              <Route path="students" element={<AdminStudentsPage />} />
              <Route path="internships" element={<AdminInternshipsPage />} />
              <Route path="applications" element={<AdminApplicationsPage />} />
              <Route path="tasks" element={<AdminTasksPage />} />
              <Route path="submissions" element={<AdminSubmissionsPage />} />
              <Route path="payments" element={<AdminPaymentsPage />} />
              <Route path="certificates" element={<AdminCertificatesPage />} />
              <Route path="analytics" element={<AdminAnalyticsPage />} />
              <Route path="audit-logs" element={<AdminAuditLogsPage />} />
              <Route path="messages" element={<AdminMessagesPage />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
