'use client';

import { useRouter, useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api } from '@/lib/api';
import { LoadingSpinner } from '@/components/ui/loading';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

const jobSchema = z.object({
  customerId: z.string().min(1),
  serviceTypeId: z.string().min(1),
  assignedWorkerId: z.string().optional(),
  title: z.string().min(3),
  description: z.string().optional(),
  scheduledDate: z.string().min(1),
  scheduledStartTime: z.string().optional(),
  scheduledEndTime: z.string().optional(),
  priority: z.string(),
  locationStreet: z.string().min(2),
  locationPostalCode: z.string().min(4),
  locationCity: z.string().min(2),
  internalNotes: z.string().optional(),
  customerNotes: z.string().optional(),
  price: z.coerce.number().min(0),
});

type JobForm = z.infer<typeof jobSchema>;

export default function EditJobPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: job, isLoading } = useQuery({
    queryKey: ['job', id],
    queryFn: () => api.get<any>(`/jobs/${id}`),
  });

  const { data: customers } = useQuery({
    queryKey: ['customers-list'],
    queryFn: () => api.get<any>('/customers?limit=100'),
  });

  const { data: serviceTypes } = useQuery({
    queryKey: ['service-types'],
    queryFn: () => api.get<any[]>('/service-types'),
  });

  const { data: workers } = useQuery({
    queryKey: ['workers'],
    queryFn: () => api.get<any[]>('/workers'),
  });

  const { register, handleSubmit, formState: { errors } } = useForm<JobForm>({
    resolver: zodResolver(jobSchema),
    values: job
      ? {
          customerId: job.customerId,
          serviceTypeId: job.serviceTypeId,
          assignedWorkerId: job.assignedWorkerId || '',
          title: job.title,
          description: job.description || '',
          scheduledDate: job.scheduledDate?.split('T')[0] || '',
          scheduledStartTime: job.scheduledStartTime || '',
          scheduledEndTime: job.scheduledEndTime || '',
          priority: job.priority,
          locationStreet: job.locationStreet,
          locationPostalCode: job.locationPostalCode,
          locationCity: job.locationCity,
          internalNotes: job.internalNotes || '',
          customerNotes: job.customerNotes || '',
          price: job.price,
        }
      : undefined,
  });

  const mutation = useMutation({
    mutationFn: (data: JobForm) => {
      const body: any = { ...data };
      if (!body.assignedWorkerId) delete body.assignedWorkerId;
      return api.patch(`/jobs/${id}`, body);
    },
    onSuccess: () => {
      toast.success('Job updated');
      queryClient.invalidateQueries({ queryKey: ['job', id] });
      router.push(`/jobs/${id}`);
    },
    onError: (err: any) => toast.error(err.message),
  });

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href={`/jobs/${id}`} className="p-2 hover:bg-gray-100 rounded-lg">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Edit Job</h1>
      </div>

      <div className="card p-6">
        <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="label">Customer *</label>
              <select className="input-field" {...register('customerId')}>
                <option value="">Select customer</option>
                {customers?.data?.map((c: any) => (
                  <option key={c.id} value={c.id}>{c.contactName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Service Type *</label>
              <select className="input-field" {...register('serviceTypeId')}>
                <option value="">Select service</option>
                {serviceTypes?.map((s: any) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="label">Title *</label>
            <input className="input-field" {...register('title')} />
            {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>}
          </div>

          <div>
            <label className="label">Description</label>
            <textarea rows={2} className="input-field" {...register('description')} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="label">Date *</label>
              <input type="date" className="input-field" {...register('scheduledDate')} />
            </div>
            <div>
              <label className="label">Start Time</label>
              <input type="time" className="input-field" {...register('scheduledStartTime')} />
            </div>
            <div>
              <label className="label">End Time</label>
              <input type="time" className="input-field" {...register('scheduledEndTime')} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="label">Worker</label>
              <select className="input-field" {...register('assignedWorkerId')}>
                <option value="">Unassigned</option>
                {workers?.map((w: any) => (
                  <option key={w.id} value={w.id}>{w.firstName} {w.lastName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Priority</label>
              <select className="input-field" {...register('priority')}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="md:col-span-3">
              <label className="label">Street *</label>
              <input className="input-field" {...register('locationStreet')} />
            </div>
            <div>
              <label className="label">Postal Code *</label>
              <input className="input-field" {...register('locationPostalCode')} />
            </div>
            <div className="md:col-span-2">
              <label className="label">City *</label>
              <input className="input-field" {...register('locationCity')} />
            </div>
          </div>

          <div className="w-48">
            <label className="label">Price (€) *</label>
            <input type="number" step="0.01" className="input-field" {...register('price')} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="label">Internal Notes</label>
              <textarea rows={2} className="input-field" {...register('internalNotes')} />
            </div>
            <div>
              <label className="label">Customer Notes</label>
              <textarea rows={2} className="input-field" {...register('customerNotes')} />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Link href={`/jobs/${id}`} className="btn-secondary">Cancel</Link>
            <button type="submit" disabled={mutation.isPending} className="btn-primary">
              {mutation.isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
