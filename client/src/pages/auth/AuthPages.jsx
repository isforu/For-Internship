import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  Lock,
  Mail,
  Phone,
  User,
  XCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { setUser } from '../../features/authSlice';
import {
  forgotPasswordApi,
  loginApi,
  registerApi,
  resetPasswordApi,
  verifyEmailApi,
} from '../../services/studentService';
import { Logo } from '../../components/common/Logo';
import { Button } from '../../components/common/Button';

const strongPassword = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Include at least one uppercase letter')
  .regex(/[a-z]/, 'Include at least one lowercase letter')
  .regex(/[0-9]/, 'Include at least one number');

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
});

const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Enter your full name'),
    email: z.string().trim().email('Enter a valid email address'),
    phone: z.string().trim().min(8, 'Enter a valid phone number').max(20),
    college: z.string().trim().min(2, 'Enter your college or institution'),
    branch: z.string().trim().min(2, 'Enter your course / branch'),
    graduationYear: z.string().trim().regex(/^\d{4}$/, 'Enter a 4-digit year (e.g., 2027)'),
    password: strongPassword,
    confirmPassword: z.string().min(1, 'Confirm your password'),
    termsAccepted: z.literal(true, {
      errorMap: () => ({ message: 'You must accept the terms & unpaid disclosure' }),
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  });

const forgotSchema = z.object({
  email: z.string().trim().email('Enter your registered email address'),
});

const resetSchema = z
  .object({
    token: z.string().min(10, 'Reset token is missing or invalid'),
    password: strongPassword,
    confirmPassword: z.string().min(1, 'Confirm your new password'),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  });

function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-[calc(100vh-70px)] items-center justify-center bg-surface px-4 py-12">
      <div className="w-full max-w-lg">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>
        <div className="card-surface p-6 sm:p-8">
          <div className="text-center">
            <h1 className="font-display text-2xl font-extrabold text-navy">{title}</h1>
            <p className="mt-1.5 text-sm text-ink-muted">{subtitle}</p>
          </div>
          <div className="mt-6">{children}</div>
        </div>
        {footer && <div className="mt-5 text-center text-sm text-ink-muted">{footer}</div>}
      </div>
    </div>
  );
}

export function LoginPage() {
  const [params] = useSearchParams();
  const redirect = params.get('redirect');
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values) => {
    try {
      const data = await loginApi(values);
      dispatch(setUser(data.user));
      toast.success(`Welcome back, ${data.user.fullName.split(' ')[0]}!`);
      if (redirect && redirect.startsWith('/')) {
        navigate(redirect, { replace: true });
      } else {
        navigate(data.user.role === 'admin' ? '/admin/dashboard' : '/student/dashboard', {
          replace: true,
        });
      }
    } catch (err) {
      toast.error(err.userMessage || 'Unable to sign in. Check your credentials and backend connection.');
    }
  };

  return (
    <AuthShell
      title="Sign in to INTERNIQO"
      subtitle={
        redirect
          ? 'Sign in to continue your internship enrollment.'
          : 'Access your tasks, submissions, and certificates.'
      }
      footer={
        <>
          New to INTERNIQO?{' '}
          <Link to="/register" className="font-semibold text-brand-blue hover:underline">
            Create a student account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <label htmlFor="login-email" className="label-text">Email Address</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="student@college.edu"
              className="input-field pl-10"
              {...register('email')}
            />
          </div>
          {errors.email && <p className="mt-1 text-xs text-status-danger">{errors.email.message}</p>}
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="login-password" className="label-text">Password</label>
            <Link to="/forgot-password" className="text-xs font-semibold text-brand-blue hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              className="input-field pl-10"
              {...register('password')}
            />
          </div>
          {errors.password && <p className="mt-1 text-xs text-status-danger">{errors.password.message}</p>}
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Signing In…' : 'Sign In'}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </form>
    </AuthShell>
  );
}

export function RegisterPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(registerSchema) });

  const onSubmit = async (values) => {
    try {
      const data = await registerApi({
        ...values,
        graduationYear: Number(values.graduationYear),
      });
      dispatch(setUser(data.user));
      toast.success('Account created! Welcome to INTERNIQO.');
      navigate('/student/dashboard', { replace: true });
    } catch (err) {
      toast.error(err.userMessage || 'Unable to register. Please verify your details.');
    }
  };

  return (
    <AuthShell
      title="Create Student Account"
      subtitle="Join INTERNIQO to enroll in practical, project-based internship tracks."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-blue hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="reg-name" className="label-text">Full Name</label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
              <input id="reg-name" placeholder="Full legal name (for certificates)" className="input-field pl-10" {...register('fullName')} />
            </div>
            {errors.fullName && <p className="mt-1 text-xs text-status-danger">{errors.fullName.message}</p>}
          </div>

          <div>
            <label htmlFor="reg-email" className="label-text">Email</label>
            <input id="reg-email" type="email" placeholder="you@college.edu" className="input-field" {...register('email')} />
            {errors.email && <p className="mt-1 text-xs text-status-danger">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="reg-phone" className="label-text">Phone Number</label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
              <input id="reg-phone" placeholder="9876543210" className="input-field pl-10" {...register('phone')} />
            </div>
            {errors.phone && <p className="mt-1 text-xs text-status-danger">{errors.phone.message}</p>}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="reg-college" className="label-text">College / Institution</label>
            <div className="relative">
              <GraduationCap className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
              <input id="reg-college" placeholder="Your college or university name" className="input-field pl-10" {...register('college')} />
            </div>
            {errors.college && <p className="mt-1 text-xs text-status-danger">{errors.college.message}</p>}
          </div>

          <div>
            <label htmlFor="reg-branch" className="label-text">Course / Branch</label>
            <input id="reg-branch" placeholder="e.g., B.E. Computer" className="input-field" {...register('branch')} />
            {errors.branch && <p className="mt-1 text-xs text-status-danger">{errors.branch.message}</p>}
          </div>

          <div>
            <label htmlFor="reg-year" className="label-text">Graduation Year</label>
            <input id="reg-year" placeholder="2027" className="input-field" {...register('graduationYear')} />
            {errors.graduationYear && <p className="mt-1 text-xs text-status-danger">{errors.graduationYear.message}</p>}
          </div>

          <div>
            <label htmlFor="reg-pass" className="label-text">Password</label>
            <input id="reg-pass" type="password" placeholder="Abc12345" className="input-field" {...register('password')} />
            {errors.password && <p className="mt-1 text-xs text-status-danger">{errors.password.message}</p>}
          </div>

          <div>
            <label htmlFor="reg-confirm" className="label-text">Confirm Password</label>
            <input id="reg-confirm" type="password" placeholder="Repeat password" className="input-field" {...register('confirmPassword')} />
            {errors.confirmPassword && <p className="mt-1 text-xs text-status-danger">{errors.confirmPassword.message}</p>}
          </div>
        </div>

        <label className="flex cursor-pointer items-start gap-2.5 text-xs text-ink-muted">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-blue focus:ring-brand-blue"
            {...register('termsAccepted')}
          />
          <span>
            I accept the{' '}
            <Link to="/terms-and-conditions" className="font-semibold text-brand-blue hover:underline">
              Terms & Conditions
            </Link>{' '}
            and{' '}
            <Link to="/privacy-policy" className="font-semibold text-brand-blue hover:underline">
              Privacy Policy
            </Link>
            , and understand internships are unpaid with a disclosed post-completion certificate fee.
          </span>
        </label>
        {errors.termsAccepted && <p className="text-xs text-status-danger">{errors.termsAccepted.message}</p>}

        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Creating Account…' : 'Create Account'}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </form>
    </AuthShell>
  );
}

export function ForgotPasswordPage() {
  const [sentMessage, setSentMessage] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(forgotSchema) });

  const onSubmit = async (values) => {
    try {
      const data = await forgotPasswordApi(values);
      setSentMessage(data.message);
      toast.success('Reset instructions requested.');
    } catch (err) {
      toast.error(err.userMessage || 'Unable to process request.');
    }
  };

  return (
    <AuthShell
      title="Forgot Password"
      subtitle="Enter your registered email to receive a password reset link."
      footer={
        <Link to="/login" className="font-semibold text-brand-blue hover:underline">
          Back to Sign In
        </Link>
      }
    >
      {sentMessage && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-status-success" />
          <p>{sentMessage}</p>
        </div>
      )}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <label htmlFor="forgot-email" className="label-text">Email Address</label>
          <input id="forgot-email" type="email" placeholder="you@college.edu" className="input-field" {...register('email')} />
          {errors.email && <p className="mt-1 text-xs text-status-danger">{errors.email.message}</p>}
        </div>
        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Sending…' : 'Send Reset Link'}
        </Button>
      </form>
    </AuthShell>
  );
}

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(resetSchema),
    defaultValues: { token: params.get('token') || '' },
  });

  const onSubmit = async (values) => {
    try {
      const data = await resetPasswordApi({ token: values.token, password: values.password });
      toast.success(data.message);
      navigate('/login');
    } catch (err) {
      toast.error(err.userMessage || 'Reset link invalid or expired.');
    }
  };

  return (
    <AuthShell
      title="Reset Password"
      subtitle="Choose a strong new password for your INTERNIQO account."
      footer={
        <Link to="/login" className="font-semibold text-brand-blue hover:underline">
          Back to Sign In
        </Link>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <input type="hidden" {...register('token')} />
        {errors.token && <p className="text-xs text-status-danger">{errors.token.message}</p>}
        <div>
          <label htmlFor="reset-pass" className="label-text">New Password</label>
          <input id="reset-pass" type="password" placeholder="Abc12345" className="input-field" {...register('password')} />
          {errors.password && <p className="mt-1 text-xs text-status-danger">{errors.password.message}</p>}
        </div>
        <div>
          <label htmlFor="reset-confirm" className="label-text">Confirm Password</label>
          <input id="reset-confirm" type="password" placeholder="Repeat new password" className="input-field" {...register('confirmPassword')} />
          {errors.confirmPassword && <p className="mt-1 text-xs text-status-danger">{errors.confirmPassword.message}</p>}
        </div>
        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Updating…' : 'Update Password'}
        </Button>
      </form>
    </AuthShell>
  );
}

export function VerifyEmailPage() {
  const [params] = useSearchParams();
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('Verifying your email address…');

  useEffect(() => {
    const token = params.get('token');
    if (!token) {
      setStatus('error');
      setMessage('Verification token missing from URL.');
      return;
    }
    verifyEmailApi(token)
      .then((res) => {
        setStatus('success');
        setMessage(res.message || 'Email verified successfully!');
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err.userMessage || 'Invalid or expired verification token.');
      });
  }, [params]);

  return (
    <AuthShell title="Email Verification" subtitle="Confirming your student account email.">
      <div className="flex flex-col items-center gap-3 py-4 text-center">
        {status === 'loading' && (
          <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-navy-100 border-t-brand-blue" />
        )}
        {status === 'success' && <CheckCircle2 className="h-12 w-12 text-status-success" />}
        {status === 'error' && <XCircle className="h-12 w-12 text-status-danger" />}
        <p className="text-sm text-ink-muted">{message}</p>
        <Link
          to="/login"
          className="mt-2 inline-flex h-10 items-center rounded-xl bg-brand-blue px-5 text-sm font-semibold text-white hover:bg-brand-blue-dark"
        >
          Go to Sign In
        </Link>
      </div>
    </AuthShell>
  );
}
