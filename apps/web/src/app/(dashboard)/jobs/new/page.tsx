'use client';

import { useRouter } from 'next/navigation';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api } from '@/lib/api';
import { LoadingSpinner } from '@/components/ui/loading';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

const jobSchema = z.object({
  customerId: z.string().min(1, 'Customer is required'),
  serviceTypeId: z.string().min(1, 'Service type is required'),
  assignedWorkerId: z.string().optional(),
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().optional(),
  scheduledDate: z.string().min(1, 'Date is required'),
  scheduledStartTime: z.string().optional(),
  scheduledEndTime: z.string().optional(),
  priority: z.string().default('medium'),
  locationStreet: z.string().min(2, 'Street is required'),
  locationPostalCode: z.string().min(4, 'Postal code is required'),
  locationCity: z.string().min(2, 'City is required'),
  internalNotes: z.string().optional(),
  customerNotes: z.string().optional(),
  price: z.coerce.number().min(0, 'Price must be positive'),
});

type JobForm = z.infer<typeof jobSchema>;

export default function NewJobPage() {
  const router = useRouter();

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

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<JobForm>({
    resolver: zodResolver(jobSchema),
    defaultValues: { priority: 'medium', price: 0 },
  });

  const selectedCustomerId = watch('customerId');
  const selectedServiceTypeId = watch('serviceTypeId');

  const mutation = useMutation({
    mutationFn: (data: JobForm) => {
      const body: any = { ...data };
      if (!body.assignedWorkerId) delete body.assignedWorkerId;
      return api.post('/jobs', body);
    },
    onSuccess: () => {
      toast.success('Job created');
      router.push('/jobs');
    },
    onError: (err: any) => toast.error(err.message),
  });

  // Auto-fill location from customer
  const handleCustomerChange = (customerId: string) => {
    const customer = customers?.data?.find((c: any) => c.id === customerId);
    if (customer) {
      setValue('locationStreet', customer.street);
      setValue('locationPostalCode', customer.postalCode);
      setValue('locationCity', customer.city);
    }
  };

  // Auto-fill price from service type
  const handleServiceTypeChange = (serviceTypeId: string) => {
    const st = serviceTypes?.find((s: any) => s.id === serviceTypeId);
    if (st) {
      setValue('price', st.defaultPrice);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/jobs" className="p-2 hover:bg-gray-100 rounded-lg">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">New Job</h1>
          <p className="text-sm text-gray-500 mt-1">Schedule a new job or appointment</p>
        </div>
      </div>

      <div className="card p-6">
        <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-5">
          {/* Customer & Service */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="label">Customer *</label>
              <select
                className="input-field"
                {...register('customerId')}
                onChange={(e) => {
                  register('customerId').onChange(e);
                  handleCustomerChange(e.target.value);
                }}
              >
                <option value="">Select customer</option>
                {customers?.data?.map((c: any) => (
                  <option key={c.id} value={c.id}>{c.contactName}{c.companyName ? ` (${c.companyName})` : ''}</option>
                ))}
              </select>
              {errors.customerId && <p className="mt-1 text-xs text-red-600">{errors.customerId.message}</p>}
            </div>

            <div>
              <label className="label">Service Type *</label>
              <select
                className="input-field"
                {...register('serviceTypeId')}
                onChange={(e) => {
                  register('serviceTypeId').onChange(e);
                  handleServiceTypeChange(e.target.value);
                }}
              >
                <option value="">Select service</option>
                {serviceTypes?.map((s: any) => (
                  <option key={s.id} value={s.id}>{s.name} ({s.defaultPrice}€)</option>
                ))}
              </select>
              {errors.serviceTypeId && <p className="mt-1 text-xs text-red-600">{errors.serviceTypeId.message}</p>}
            </div>
          </div>

          {/* Title & Description */}
          <div>
            <label className="label">Title *</label>
            <input className="input-field" {...register('title')} />
            {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>}
          </div>

          <div>
            <label className="label">Description</label>
            <textarea rows={2} className="input-field" {...register('description')} />
          </div>

          {/* Schedule */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="label">Date *</label>
              <input type="date" className="input-field" {...register('scheduledDate')} />
              {errors.scheduledDate && <p className="mt-1 text-xs text-red-600">{errors.scheduledDate.message}</p>}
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

          {/* Worker & Priority */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="label">Assign Worker</label>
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

          {/* Location */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="md:col-span-3">
              <label className="label">Location Street *</label>
              <input className="input-field" {...register('locationStreet')} />
              {errors.locationStreet && <p className="mt-1 text-xs text-red-600">{errors.locationStreet.message}</p>}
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

          {/* Price */}
          <div className="w-48">
            <label className="label">Price (€) *</label>
            <input type="number" step="0.01" className="input-field" {...register('price')} />
            {errors.price && <p className="mt-1 text-xs text-red-600">{errors.price.message}</p>}
          </div>

          {/* Notes */}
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
            <Link href="/jobs" className="btn-secondary">Cancel</Link>
            <button type="submit" disabled={mutation.isPending} className="btn-primary">
              {mutation.isPending ? 'Creating...' : 'Create Job'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
