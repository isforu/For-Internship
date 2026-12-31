import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Save, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { updateProfileApi } from '../../services/studentService';
import { setUser } from '../../features/authSlice';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';

const profileSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required'),
  phone: z.string().trim().min(8, 'Enter a valid phone number').max(20),
  college: z.string().trim().min(2, 'College name is required'),
  branch: z.string().trim().min(2, 'Branch is required'),
  graduationYear: z.coerce.number().int().min(2000).max(2035),
  skillsText: z.string().optional(),
  githubProfile: z.string().trim().refine((v) => !v || /^https?:\/\/.+/i.test(v), 'Must be http(s) URL').optional(),
  linkedinProfile: z.string().trim().refine((v) => !v || /^https?:\/\/.+/i.test(v), 'Must be http(s) URL').optional(),
  portfolioUrl: z.string().trim().refine((v) => !v || /^https?:\/\/.+/i.test(v), 'Must be http(s) URL').optional(),
});

export function StudentProfilePage() {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: '',
      phone: '',
      college: '',
      branch: '',
      graduationYear: 2027,
      skillsText: '',
      githubProfile: '',
      linkedinProfile: '',
      portfolioUrl: '',
    },
  });

  useEffect(() => {
    if (user) {
      reset({
        fullName: user.fullName || '',
        phone: user.phone || '',
        college: user.college || '',
        branch: user.branch || '',
        graduationYear: user.graduationYear || 2027,
        skillsText: (user.skills || []).join(', '),
        githubProfile: user.githubProfile || '',
        linkedinProfile: user.linkedinProfile || '',
        portfolioUrl: user.portfolioUrl || '',
      });
    }
  }, [user, reset]);

  const onSubmit = async (values) => {
    try {
      const payload = {
        fullName: values.fullName,
        phone: values.phone,
        college: values.college,
        branch: values.branch,
        graduationYear: values.graduationYear,
        skills: (values.skillsText || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        githubProfile: values.githubProfile || '',
        linkedinProfile: values.linkedinProfile || '',
        portfolioUrl: values.portfolioUrl || '',
      };
      const res = await updateProfileApi(payload);
      dispatch(setUser(res.user));
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(err.userMessage || 'Unable to save profile updates.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy sm:text-3xl">My Profile</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Keep your academic details and developer links accurate. Your full name appears on
            issued certificates.
          </p>
        </div>
        <Badge variant={user?.isVerified ? 'success' : 'warning'} dot>
          {user?.isVerified ? 'Email Verified' : 'Email Unverified'}
        </Badge>
      </div>

      <div className="card-surface p-6 sm:p-8">
        <div className="mb-6 flex items-center gap-4 border-b border-slate-100 pb-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-navy text-xl font-extrabold text-white">
            <User className="h-8 w-8" />
          </div>
          <div>
            <p className="text-lg font-bold text-navy">{user?.fullName}</p>
            <p className="text-sm text-ink-muted">{user?.email}</p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-brand-blue">
              Role: {user?.role}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="prof-name" className="label-text">Full Name</label>
              <input id="prof-name" className="input-field" {...register('fullName')} />
              {errors.fullName && <p className="mt-1 text-xs text-status-danger">{errors.fullName.message}</p>}
            </div>

            <div>
              <label htmlFor="prof-phone" className="label-text">Phone Number</label>
              <input id="prof-phone" className="input-field" {...register('phone')} />
              {errors.phone && <p className="mt-1 text-xs text-status-danger">{errors.phone.message}</p>}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="prof-college" className="label-text">College / Institution</label>
              <input id="prof-college" className="input-field" {...register('college')} />
              {errors.college && <p className="mt-1 text-xs text-status-danger">{errors.college.message}</p>}
            </div>

            <div>
              <label htmlFor="prof-branch" className="label-text">Course / Branch</label>
              <input id="prof-branch" className="input-field" {...register('branch')} />
              {errors.branch && <p className="mt-1 text-xs text-status-danger">{errors.branch.message}</p>}
            </div>

            <div>
              <label htmlFor="prof-year" className="label-text">Graduation Year</label>
              <input id="prof-year" type="number" className="input-field" {...register('graduationYear')} />
              {errors.graduationYear && <p className="mt-1 text-xs text-status-danger">{errors.graduationYear.message}</p>}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="prof-skills" className="label-text">Skills (comma-separated)</label>
              <input id="prof-skills" placeholder="React, Node.js, MongoDB, Python" className="input-field" {...register('skillsText')} />
            </div>

            <div>
              <label htmlFor="prof-github" className="label-text">GitHub Profile URL</label>
              <input id="prof-github" type="url" placeholder="https://github.com/username" className="input-field" {...register('githubProfile')} />
              {errors.githubProfile && <p className="mt-1 text-xs text-status-danger">{errors.githubProfile.message}</p>}
            </div>

            <div>
              <label htmlFor="prof-linkedin" className="label-text">LinkedIn Profile URL</label>
              <input id="prof-linkedin" type="url" placeholder="https://linkedin.com/in/username" className="input-field" {...register('linkedinProfile')} />
              {errors.linkedinProfile && <p className="mt-1 text-xs text-status-danger">{errors.linkedinProfile.message}</p>}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="prof-portfolio" className="label-text">Portfolio URL</label>
              <input id="prof-portfolio" type="url" placeholder="https://yourportfolio.dev" className="input-field" {...register('portfolioUrl')} />
              {errors.portfolioUrl && <p className="mt-1 text-xs text-status-danger">{errors.portfolioUrl.message}</p>}
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" size="lg" disabled={isSubmitting}>
              <Save className="h-4 w-4" />
              {isSubmitting ? 'Saving…' : 'Save Profile'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
