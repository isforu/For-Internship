import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ExternalLink,
  GitBranch,
  History,
  MessageSquare,
  Paperclip,
  Send,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  fetchStudentInternships,
  fetchStudentSubmissions,
  fetchStudentTasks,
  submitProjectApi,
} from '../../services/studentService';
import { formatDate } from '../../utils/formatters';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { PageLoader } from '../../components/common/Skeletons';
import { EmptyState, ErrorState } from '../../components/common/States';

const submissionSchema = z.object({
  internshipId: z.string().min(1, 'Select an enrolled internship'),
  taskId: z.string().min(1, 'Select a task'),
  githubUrl: z
    .string()
    .trim()
    .url('Enter a valid URL (e.g., https://github.com/user/repo)')
    .refine((v) => /^https?:\/\//i.test(v), 'URL must start with https:// or http://'),
  liveUrl: z
    .string()
    .trim()
    .url('Enter a valid live project URL')
    .refine((v) => /^https?:\/\//i.test(v), 'URL must start with https:// or http://'),
  technologies: z.string().trim().min(2, 'List at least one technology (comma-separated)'),
  description: z.string().trim().min(15, 'Provide at least 15 characters describing your solution'),
});

const STATUS_BADGE = {
  Approved: 'success',
  'Revision Required': 'warning',
  Rejected: 'danger',
  Submitted: 'blue',
  'Under Review': 'purple',
};

export function StudentSubmissionsPage() {
  const [params] = useSearchParams();
  const [internships, setInternships] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(submissionSchema),
    defaultValues: {
      internshipId: params.get('internshipId') || '',
      taskId: params.get('taskId') || '',
      githubUrl: '',
      liveUrl: '',
      technologies: '',
      description: '',
    },
  });

  const selectedInternshipId = watch('internshipId');

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [intData, taskData, subData] = await Promise.all([
        fetchStudentInternships(),
        fetchStudentTasks(),
        fetchStudentSubmissions(),
      ]);
      setInternships(intData);
      setTasks(taskData);
      setSubmissions(subData);
      if (!selectedInternshipId && params.get('internshipId')) {
        setValue('internshipId', params.get('internshipId'));
      }
      if (params.get('taskId')) {
        setValue('taskId', params.get('taskId'));
      }
    } catch (err) {
      setError(err.userMessage || 'Unable to load submissions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const availableTasks = useMemo(() => {
    if (!selectedInternshipId) return tasks;
    return tasks.filter(
      (t) => String(t.internshipId?._id || t.internshipId) === String(selectedInternshipId)
    );
  }, [tasks, selectedInternshipId]);

  const onSubmit = async (values) => {
    try {
      const res = await submitProjectApi({
        ...values,
        technologies: values.technologies
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        files,
      });
      toast.success(res.message || 'Project submitted successfully!');
      reset({ internshipId: values.internshipId, taskId: '', githubUrl: '', liveUrl: '', technologies: '', description: '' });
      setFiles([]);
      await loadAll();
    } catch (err) {
      toast.error(err.userMessage || 'Could not submit project. Please verify your inputs.');
    }
  };

  if (loading) return <PageLoader />;
  if (error) return <ErrorState description={error} onRetry={loadAll} />;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-navy sm:text-3xl">
          Project Submissions
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Submit your GitHub repository and live deployment URL. Revisions create a new tracked
          version automatically.
        </p>
      </div>

      {/* Submission form */}
      <div className="card-surface p-6 sm:p-7">
        <h2 className="flex items-center gap-2 text-lg font-bold text-navy">
          <Send className="h-5 w-5 text-brand-blue" />
          Submit / Resubmit a Project
        </h2>

        {internships.length === 0 ? (
          <p className="mt-4 text-sm text-ink-muted">
            Enroll in an internship first to submit project deliverables.
          </p>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-5" noValidate>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="sub-internship" className="label-text">Internship</label>
                <select id="sub-internship" className="input-field" {...register('internshipId')}>
                  <option value="">Select enrolled internship…</option>
                  {internships.map((app) => (
                    <option key={app._id} value={app.internshipId?._id}>
                      {app.internshipId?.title}
                    </option>
                  ))}
                </select>
                {errors.internshipId && (
                  <p className="mt-1 text-xs text-status-danger">{errors.internshipId.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="sub-task" className="label-text">Task</label>
                <select id="sub-task" className="input-field" {...register('taskId')}>
                  <option value="">Select task…</option>
                  {availableTasks.map((t) => (
                    <option
                      key={t._id}
                      value={t._id}
                      disabled={t.studentStatus === 'Approved'}
                    >
                      Task {t.order}: {t.title} ({t.studentStatus})
                    </option>
                  ))}
                </select>
                {errors.taskId && (
                  <p className="mt-1 text-xs text-status-danger">{errors.taskId.message}</p>
                )}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="sub-github" className="label-text">GitHub Repository URL</label>
                <input
                  id="sub-github"
                  type="url"
                  placeholder="https://github.com/username/project-repo"
                  className="input-field"
                  {...register('githubUrl')}
                />
                {errors.githubUrl && (
                  <p className="mt-1 text-xs text-status-danger">{errors.githubUrl.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="sub-live" className="label-text">Live Project URL</label>
                <input
                  id="sub-live"
                  type="url"
                  placeholder="https://your-project.vercel.app"
                  className="input-field"
                  {...register('liveUrl')}
                />
                {errors.liveUrl && (
                  <p className="mt-1 text-xs text-status-danger">{errors.liveUrl.message}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="sub-tech" className="label-text">Technologies Used</label>
              <input
                id="sub-tech"
                placeholder="React, Node.js, Express, MongoDB, Tailwind CSS"
                className="input-field"
                {...register('technologies')}
              />
              {errors.technologies && (
                <p className="mt-1 text-xs text-status-danger">{errors.technologies.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="sub-desc" className="label-text">Project Description</label>
              <textarea
                id="sub-desc"
                rows={4}
                placeholder="Summarize implemented features, architecture decisions, and any testing notes for reviewers."
                className="input-field resize-y"
                {...register('description')}
              />
              {errors.description && (
                <p className="mt-1 text-xs text-status-danger">{errors.description.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="sub-files" className="label-text flex items-center gap-1.5">
                <Paperclip className="h-4 w-4 text-ink-muted" />
                Supporting Attachments (optional · max 3 files, 5 MB each)
              </label>
              <input
                id="sub-files"
                type="file"
                multiple
                accept=".pdf,.png,.jpg,.jpeg,.webp,.zip,.txt,.md"
                onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 3))}
                className="block w-full rounded-xl border border-dashed border-slate-300 bg-surface px-4 py-3 text-xs text-ink-muted file:mr-3 file:rounded-lg file:border-0 file:bg-navy file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-navy-800"
              />
              {files.length > 0 && (
                <p className="mt-1.5 text-xs text-ink-muted">
                  Selected: {files.map((f) => f.name).join(', ')}
                </p>
              )}
            </div>

            <div className="flex justify-end">
              <Button type="submit" size="lg" disabled={isSubmitting}>
                <Send className="h-4 w-4" />
                {isSubmitting ? 'Submitting…' : 'Submit Project'}
              </Button>
            </div>
          </form>
        )}
      </div>

      {/* Submission history */}
      <div className="space-y-4">
        <h2 className="flex items-center gap-2 text-lg font-bold text-navy">
          <History className="h-5 w-5 text-brand-blue" />
          Submission History & Admin Feedback
        </h2>

        {submissions.length === 0 ? (
          <EmptyState
            icon={History}
            title="No submissions yet"
            description="Your submitted versions, review decisions, and feedback notes will appear here."
          />
        ) : (
          <div className="space-y-4">
            {submissions.map((sub) => (
              <div key={sub._id} className="card-surface p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-navy-50 px-2 py-0.5 font-mono text-xs font-bold text-navy">
                        v{sub.version}
                      </span>
                      <Badge variant={STATUS_BADGE[sub.status] || 'neutral'} dot>
                        {sub.status}
                      </Badge>
                      <span className="text-xs text-ink-subtle">
                        {formatDate(sub.submittedAt)}
                      </span>
                    </div>
                    <h3 className="mt-2 text-base font-bold text-navy">
                      {sub.taskId?.title || 'Task'} —{' '}
                      <span className="font-medium text-ink-muted">{sub.internshipId?.title}</span>
                    </h3>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <a
                      href={sub.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-navy hover:bg-navy-50"
                    >
                      <GitBranch className="h-3.5 w-3.5" />
                      GitHub
                    </a>
                    <a
                      href={sub.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-brand-blue hover:bg-blue-50"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Live URL
                    </a>
                  </div>
                </div>

                <p className="mt-3 text-sm text-ink-muted">{sub.description}</p>

                {sub.technologies?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {sub.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md bg-surface px-2 py-0.5 text-[11px] font-medium text-ink"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                {sub.latestReview && (
                  <div
                    className={`mt-4 rounded-xl border p-4 text-xs sm:text-sm ${
                      sub.latestReview.decision === 'Approved'
                        ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
                        : sub.latestReview.decision === 'Revision Required'
                          ? 'border-amber-200 bg-amber-50/80 text-amber-950'
                          : 'border-red-200 bg-red-50/70 text-red-950'
                    }`}
                  >
                    <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider">
                      <MessageSquare className="h-3.5 w-3.5" />
                      Admin Feedback · {formatDate(sub.latestReview.reviewedAt)}
                    </p>
                    <p className="mt-1">
                      {sub.latestReview.feedback || 'Marked approved with no additional remarks.'}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
