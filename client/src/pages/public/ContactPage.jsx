import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  CheckCircle2,
  Clock,
  HelpCircle,
  Mail,
  Send,
  ShieldCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { submitContactMessage } from '../../services/publicService';
import { Button } from '../../components/common/Button';

const contactSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name').max(100),
  email: z.string().trim().email('Please enter a valid email address'),
  category: z.enum([
    'General Inquiry',
    'Internship Enrollment',
    'Task & Submission Support',
    'Payment & Certificate Fee',
    'Certificate Verification',
  ]),
  subject: z.string().trim().min(4, 'Subject must be at least 4 characters').max(140),
  message: z.string().trim().min(15, 'Please provide at least 15 characters').max(2000),
});

export function ContactPage() {
  const [submittedInfo, setSubmittedInfo] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      fullName: '',
      email: '',
      category: 'General Inquiry',
      subject: '',
      message: '',
    },
  });

  const onSubmit = async (values) => {
    try {
      const res = await submitContactMessage(values);
      setSubmittedInfo(res);
      toast.success('Inquiry submitted successfully.');
      reset();
    } catch (err) {
      toast.error(err.message || 'Could not submit your inquiry.');
    }
  };

  return (
    <div className="min-h-screen bg-surface pb-20">
      <section className="border-b border-slate-200/80 bg-white py-14 sm:py-16">
        <div className="container-app max-w-3xl text-center">
          <span className="inline-flex items-center rounded-full border border-blue-100 bg-blue-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-brand-blue">
            Support
          </span>
          <h1 className="mt-4 font-display text-3xl font-extrabold text-navy sm:text-4xl">
            Contact INTERNIQO
          </h1>
          <p className="mt-3 text-sm text-ink-muted sm:text-base">
            Questions about enrollment, task submissions, certificate fees, or verification? Send a
            message and our team will assist you.
          </p>
        </div>
      </section>

      <section className="container-app mt-10 grid gap-8 lg:grid-cols-12">
        {/* Left info panel */}
        <div className="space-y-4 lg:col-span-4">
          <div className="card-surface p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-brand-blue">
              <Mail className="h-5 w-5" />
            </div>
            <h2 className="mt-3 text-base font-bold text-navy">Support Email</h2>
            <p className="mt-1 text-sm text-ink-muted">support@interniqo.example</p>
            <p className="mt-1 text-xs text-ink-subtle">
              Configure your live organization email in server environment variables before launch.
            </p>
          </div>

          <div className="card-surface p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-brand-purple">
              <Clock className="h-5 w-5" />
            </div>
            <h2 className="mt-3 text-base font-bold text-navy">Response Window</h2>
            <p className="mt-1 text-sm text-ink-muted">Monday – Saturday · 10:00 AM to 6:00 PM IST</p>
            <p className="mt-1 text-xs text-ink-subtle">Target response within 1–2 business days.</p>
          </div>

          <div className="card-surface space-y-3 p-6">
            <h2 className="text-base font-bold text-navy">Quick Self-Service</h2>
            <Link
              to="/faq"
              className="flex items-center gap-2.5 rounded-xl bg-surface p-3 text-sm font-medium text-navy transition hover:bg-navy-50"
            >
              <HelpCircle className="h-4.5 w-4.5 text-brand-blue" />
              <span>Browse Frequently Asked Questions</span>
            </Link>
            <Link
              to="/verify-certificate"
              className="flex items-center gap-2.5 rounded-xl bg-surface p-3 text-sm font-medium text-navy transition hover:bg-navy-50"
            >
              <ShieldCheck className="h-4.5 w-4.5 text-status-success" />
              <span>Verify a Certificate ID</span>
            </Link>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-8">
          <div className="card-surface p-6 sm:p-8">
            <h2 className="text-xl font-bold text-navy">Send Us a Message</h2>
            <p className="mt-1 text-sm text-ink-muted">
              All fields are validated before submission. Do not include passwords or card details.
            </p>

            {submittedInfo && (
              <div className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-status-success" />
                <div>
                  <p className="font-bold">Thank you for contacting INTERNIQO.</p>
                  <p className="mt-0.5 text-xs sm:text-sm">{submittedInfo.message}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5" noValidate>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="fullName" className="label-text">
                    Full Name
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    placeholder="Enter your full name"
                    className="input-field"
                    {...register('fullName')}
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs font-medium text-status-danger">
                      {errors.fullName.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="email" className="label-text">
                    Email Address
                  </label>
                  <input
                    id="email"
                    type="email"
                    placeholder="you@college.edu"
                    className="input-field"
                    {...register('email')}
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs font-medium text-status-danger">
                      {errors.email.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="category" className="label-text">
                    Inquiry Category
                  </label>
                  <select id="category" className="input-field" {...register('category')}>
                    <option value="General Inquiry">General Inquiry</option>
                    <option value="Internship Enrollment">Internship Enrollment</option>
                    <option value="Task & Submission Support">Task & Submission Support</option>
                    <option value="Payment & Certificate Fee">Payment & Certificate Fee</option>
                    <option value="Certificate Verification">Certificate Verification</option>
                  </select>
                  {errors.category && (
                    <p className="mt-1 text-xs font-medium text-status-danger">
                      {errors.category.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="subject" className="label-text">
                    Subject
                  </label>
                  <input
                    id="subject"
                    type="text"
                    placeholder="Brief summary of your question"
                    className="input-field"
                    {...register('subject')}
                  />
                  {errors.subject && (
                    <p className="mt-1 text-xs font-medium text-status-danger">
                      {errors.subject.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="message" className="label-text">
                  Message
                </label>
                <textarea
                  id="message"
                  rows={5}
                  placeholder="Describe your issue or question clearly (include internship name or certificate ID if relevant)."
                  className="input-field resize-y"
                  {...register('message')}
                />
                {errors.message && (
                  <p className="mt-1 text-xs font-medium text-status-danger">
                    {errors.message.message}
                  </p>
                )}
              </div>

              <div className="flex justify-end">
                <Button type="submit" size="lg" disabled={isSubmitting}>
                  <Send className="h-4 w-4" />
                  {isSubmitting ? 'Sending…' : 'Send Message'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
