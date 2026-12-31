import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Briefcase, Edit3, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  createInternshipApi,
  deleteInternshipApi,
  fetchAdminInternships,
  updateInternshipApi,
} from '../../services/adminService';
import { DIFFICULTY_LEVELS, INTERNSHIP_DOMAINS } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatters';
import { Badge, DifficultyBadge, EnrollmentBadge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { PageLoader } from '../../components/common/Skeletons';
import { EmptyState, ErrorState } from '../../components/common/States';

const internshipFormSchema = z.object({
  title: z.string().trim().min(4, 'Title is required'),
  domain: z.string().trim().min(2, 'Domain is required'),
  summary: z.string().trim().min(10, 'Short summary required'),
  description: z.string().trim().min(20, 'Description required (min 20 chars)'),
  duration: z.string().trim().min(2, 'e.g., 6 Weeks'),
  durationWeeks: z.coerce.number().int().min(1).max(52),
  difficulty: z.enum(['Beginner', 'Intermediate', 'Advanced']),
  certificateFee: z.coerce.number().min(0).max(50000),
  eligibility: z.string().trim().min(5, 'Eligibility criteria required'),
  skillsText: z.string().optional(),
  enrollmentStatus: z.enum(['Open', 'Closed']),
  isPublished: z.boolean(),
  isFeatured: z.boolean(),
});

const EMPTY_DEFAULTS = {
  title: '',
  domain: 'Full Stack Development',
  summary: '',
  description: '',
  duration: '6 Weeks',
  durationWeeks: 6,
  difficulty: 'Intermediate',
  certificateFee: 49,
  eligibility: 'Open to undergraduate and postgraduate students.',
  skillsText: '',
  enrollmentStatus: 'Open',
  isPublished: true,
  isFeatured: false,
};

export function AdminInternshipsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(internshipFormSchema),
    defaultValues: EMPTY_DEFAULTS,
  });

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminInternships();
      setItems(data);
    } catch (err) {
      setError(err.userMessage || 'Unable to load internships.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    reset(EMPTY_DEFAULTS);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    reset({
      title: item.title,
      domain: item.domain,
      summary: item.summary,
      description: item.description,
      duration: item.duration,
      durationWeeks: item.durationWeeks,
      difficulty: item.difficulty,
      certificateFee: item.certificateFee,
      eligibility: item.eligibility,
      skillsText: (item.skills || []).join(', '),
      enrollmentStatus: item.enrollmentStatus,
      isPublished: Boolean(item.isPublished),
      isFeatured: Boolean(item.isFeatured),
    });
    setModalOpen(true);
  };

  const onSubmit = async (values) => {
    const payload = {
      title: values.title,
      domain: values.domain,
      summary: values.summary,
      description: values.description,
      duration: values.duration,
      durationWeeks: values.durationWeeks,
      difficulty: values.difficulty,
      certificateFee: values.certificateFee,
      eligibility: values.eligibility,
      skills: (values.skillsText || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      enrollmentStatus: values.enrollmentStatus,
      isPublished: values.isPublished,
      isFeatured: values.isFeatured,
    };

    try {
      if (editing) {
        await updateInternshipApi(editing._id, payload);
        toast.success('Internship updated.');
      } else {
        await createInternshipApi(payload);
        toast.success('Internship created.');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      toast.error(err.userMessage || 'Could not save internship.');
    }
  };

  const toggleEnrollment = async (item) => {
    try {
      const next = item.enrollmentStatus === 'Open' ? 'Closed' : 'Open';
      await updateInternshipApi(item._id, { enrollmentStatus: next });
      toast.success(`Enrollment ${next.toLowerCase()}.`);
      await load();
    } catch (err) {
      toast.error(err.userMessage || 'Failed to update enrollment status.');
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.title}" and all its tasks? This cannot be undone.`)) {
      return;
    }
    try {
      await deleteInternshipApi(item._id);
      toast.success('Internship deleted.');
      await load();
    } catch (err) {
      toast.error(err.userMessage || 'Failed to delete internship.');
    }
  };

  if (loading) return <PageLoader />;
  if (error) return <ErrorState description={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy sm:text-3xl">
            Manage Internships
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Create programs, configure certificate fees, publish tracks, and toggle enrollment.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          New Internship
        </Button>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No internships created"
          description="Create your first technical internship track to open student enrollment."
          actionLabel="Create Internship"
          onAction={openCreate}
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {items.map((item) => (
            <div key={item._id} className="card-surface flex flex-col p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant="navy">{item.domain}</Badge>
                  <DifficultyBadge level={item.difficulty} />
                  {!item.isPublished && <Badge variant="warning">Draft</Badge>}
                </div>
                <EnrollmentBadge status={item.enrollmentStatus} />
              </div>

              <h2 className="mt-3 text-lg font-bold text-navy">{item.title}</h2>
              <p className="mt-1.5 line-clamp-2 text-sm text-ink-muted">{item.summary}</p>

              <div className="mt-4 flex flex-wrap gap-4 text-xs font-medium text-ink-muted">
                <span>Duration: <strong className="text-navy">{item.duration}</strong></span>
                <span>Cert. Fee: <strong className="text-navy">{formatCurrency(item.certificateFee)}</strong></span>
                <span>Featured: <strong className="text-navy">{item.isFeatured ? 'Yes' : 'No'}</strong></span>
              </div>

              <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                <Button size="sm" variant="secondary" onClick={() => openEdit(item)}>
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button size="sm" variant="soft" onClick={() => toggleEnrollment(item)}>
                  {item.enrollmentStatus === 'Open' ? 'Close Enrollment' : 'Open Enrollment'}
                </Button>
                <Button size="sm" variant="ghost" className="ml-auto text-status-danger hover:bg-red-50" onClick={() => handleDelete(item)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Internship' : 'Create Internship'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label-text">Title</label>
              <input className="input-field" {...register('title')} />
              {errors.title && <p className="mt-1 text-xs text-status-danger">{errors.title.message}</p>}
            </div>

            <div>
              <label className="label-text">Domain</label>
              <select className="input-field" {...register('domain')}>
                {INTERNSHIP_DOMAINS.map((d) => (
                  <option key={d.id} value={d.name}>{d.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-text">Difficulty</label>
              <select className="input-field" {...register('difficulty')}>
                {DIFFICULTY_LEVELS.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-text">Duration Label</label>
              <input placeholder="6 Weeks" className="input-field" {...register('duration')} />
            </div>

            <div>
              <label className="label-text">Duration (Weeks)</label>
              <input type="number" className="input-field" {...register('durationWeeks')} />
            </div>

            <div>
              <label className="label-text">Certificate Fee (INR)</label>
              <input type="number" className="input-field" {...register('certificateFee')} />
            </div>

            <div>
              <label className="label-text">Enrollment Status</label>
              <select className="input-field" {...register('enrollmentStatus')}>
                <option value="Open">Open</option>
                <option value="Closed">Closed</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="label-text">Short Summary</label>
              <input className="input-field" {...register('summary')} />
              {errors.summary && <p className="mt-1 text-xs text-status-danger">{errors.summary.message}</p>}
            </div>

            <div className="sm:col-span-2">
              <label className="label-text">Full Description</label>
              <textarea rows={3} className="input-field" {...register('description')} />
              {errors.description && <p className="mt-1 text-xs text-status-danger">{errors.description.message}</p>}
            </div>

            <div className="sm:col-span-2">
              <label className="label-text">Eligibility</label>
              <input className="input-field" {...register('eligibility')} />
            </div>

            <div className="sm:col-span-2">
              <label className="label-text">Skills (comma-separated)</label>
              <input placeholder="React, Node.js, MongoDB" className="input-field" {...register('skillsText')} />
            </div>

            <div className="flex items-center gap-6 sm:col-span-2">
              <label className="flex items-center gap-2 text-sm text-ink">
                <input type="checkbox" {...register('isPublished')} />
                Published
              </label>
              <label className="flex items-center gap-2 text-sm text-ink">
                <input type="checkbox" {...register('isFeatured')} />
                Featured on Home
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : editing ? 'Save Changes' : 'Create Internship'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
