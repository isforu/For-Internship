import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Edit3, ListChecks, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  createTaskApi,
  deleteTaskApi,
  fetchAdminInternships,
  fetchAdminTasks,
  updateTaskApi,
} from '../../services/adminService';
import { formatDate } from '../../utils/formatters';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { PageLoader } from '../../components/common/Skeletons';
import { EmptyState, ErrorState } from '../../components/common/States';

const taskSchema = z.object({
  internshipId: z.string().min(1, 'Select an internship'),
  title: z.string().trim().min(3, 'Title is required'),
  description: z.string().trim().min(10, 'Description required (min 10 chars)'),
  instructions: z.string().optional(),
  estimatedTime: z.string().optional(),
  deadline: z.string().optional(),
  order: z.coerce.number().int().min(1),
  isMandatory: z.boolean(),
});

export function AdminTasksPage() {
  const [tasks, setTasks] = useState([]);
  const [internships, setInternships] = useState([]);
  const [filterInternshipId, setFilterInternshipId] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: { order: 1, isMandatory: true },
  });

  const load = async (intId = filterInternshipId) => {
    setLoading(true);
    setError('');
    try {
      const [intData, taskData] = await Promise.all([
        fetchAdminInternships(),
        fetchAdminTasks(intId),
      ]);
      setInternships(intData);
      setTasks(taskData);
    } catch (err) {
      setError(err.userMessage || 'Unable to load tasks.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(filterInternshipId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterInternshipId]);

  const openCreate = () => {
    setEditing(null);
    reset({
      internshipId: filterInternshipId || internships[0]?._id || '',
      title: '',
      description: '',
      instructions: '',
      estimatedTime: 'Week 1–2',
      deadline: '',
      order: tasks.length + 1,
      isMandatory: true,
    });
    setModalOpen(true);
  };

  const openEdit = (task) => {
    setEditing(task);
    reset({
      internshipId: task.internshipId?._id || task.internshipId,
      title: task.title,
      description: task.description,
      instructions: task.instructions || '',
      estimatedTime: task.estimatedTime || '',
      deadline: task.deadline ? new Date(task.deadline).toISOString().slice(0, 10) : '',
      order: task.order,
      isMandatory: Boolean(task.isMandatory),
    });
    setModalOpen(true);
  };

  const onSubmit = async (values) => {
    const payload = {
      ...values,
      deadline: values.deadline ? new Date(values.deadline).toISOString() : undefined,
    };
    try {
      if (editing) {
        const { internshipId: _ignored, ...updatePayload } = payload;
        await updateTaskApi(editing._id, updatePayload);
        toast.success('Task updated.');
      } else {
        await createTaskApi(payload);
        toast.success('Task created and assigned.');
      }
      setModalOpen(false);
      await load(filterInternshipId);
    } catch (err) {
      toast.error(err.userMessage || 'Could not save task.');
    }
  };

  const handleDelete = async (task) => {
    if (!window.confirm(`Delete task "${task.title}"?`)) return;
    try {
      await deleteTaskApi(task._id);
      toast.success('Task deleted.');
      await load(filterInternshipId);
    } catch (err) {
      toast.error(err.userMessage || 'Failed to delete task.');
    }
  };

  if (loading) return <PageLoader />;
  if (error) return <ErrorState description={error} onRetry={() => load(filterInternshipId)} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy sm:text-3xl">
            Task Management
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Create ordered mandatory and optional tasks for each internship track.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={filterInternshipId}
            onChange={(e) => setFilterInternshipId(e.target.value)}
            className="input-field w-56"
          >
            <option value="">All Internships</option>
            {internships.map((i) => (
              <option key={i._id} value={i._id}>{i.title}</option>
            ))}
          </select>
          <Button onClick={openCreate} disabled={internships.length === 0}>
            <Plus className="h-4 w-4" />
            New Task
          </Button>
        </div>
      </div>

      {tasks.length === 0 ? (
        <EmptyState
          icon={ListChecks}
          title="No tasks found"
          description="Assign structured project tasks so enrolled students can submit their work."
          actionLabel={internships.length ? 'Create Task' : undefined}
          onAction={internships.length ? openCreate : undefined}
        />
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <div key={task._id} className="card-surface flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-navy px-2 py-0.5 text-xs font-bold text-white">
                    #{task.order}
                  </span>
                  <Badge variant="navy">{task.internshipId?.title || 'Internship'}</Badge>
                  <Badge variant={task.isMandatory ? 'blue' : 'neutral'}>
                    {task.isMandatory ? 'Mandatory' : 'Optional'}
                  </Badge>
                </div>
                <h2 className="text-base font-bold text-navy">{task.title}</h2>
                <p className="text-xs text-ink-muted">{task.description}</p>
                <p className="text-[11px] text-ink-subtle">
                  {task.estimatedTime || 'Flexible'}
                  {task.deadline ? ` · Deadline: ${formatDate(task.deadline)}` : ''}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Button size="sm" variant="secondary" onClick={() => openEdit(task)}>
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button size="sm" variant="ghost" className="text-status-danger hover:bg-red-50" onClick={() => handleDelete(task)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Task' : 'Create Task'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <label className="label-text">Internship</label>
            <select className="input-field" disabled={Boolean(editing)} {...register('internshipId')}>
              {internships.map((i) => (
                <option key={i._id} value={i._id}>{i.title}</option>
              ))}
            </select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Task Order</label>
              <input type="number" className="input-field" {...register('order')} />
            </div>
            <div>
              <label className="label-text">Estimated Time</label>
              <input placeholder="Week 1–2" className="input-field" {...register('estimatedTime')} />
            </div>
          </div>
          <div>
            <label className="label-text">Title</label>
            <input className="input-field" {...register('title')} />
            {errors.title && <p className="mt-1 text-xs text-status-danger">{errors.title.message}</p>}
          </div>
          <div>
            <label className="label-text">Description</label>
            <textarea rows={3} className="input-field" {...register('description')} />
            {errors.description && <p className="mt-1 text-xs text-status-danger">{errors.description.message}</p>}
          </div>
          <div>
            <label className="label-text">Detailed Instructions (optional)</label>
            <textarea rows={2} className="input-field" {...register('instructions')} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Deadline (optional)</label>
              <input type="date" className="input-field" {...register('deadline')} />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-sm font-medium text-ink">
                <input type="checkbox" {...register('isMandatory')} />
                Mandatory for completion
              </label>
            </div>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : editing ? 'Save Task' : 'Create Task'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
