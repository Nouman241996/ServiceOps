'use client';

import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

const customerSchema = z.object({
  companyName: z.string().optional(),
  contactName: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().min(5, 'Phone is required'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  street: z.string().min(2, 'Street is required'),
  postalCode: z.string().min(4, 'Postal code is required').max(10),
  city: z.string().min(2, 'City is required'),
  notes: z.string().optional(),
});

type CustomerForm = z.infer<typeof customerSchema>;

export default function NewCustomerPage() {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CustomerForm>({
    resolver: zodResolver(customerSchema),
  });

  const mutation = useMutation({
    mutationFn: (data: CustomerForm) => api.post('/customers', data),
    onSuccess: () => {
      toast.success('Customer created');
      router.push('/customers');
    },
    onError: (err: any) => toast.error(err.message),
  });

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/customers" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">New Customer</h1>
          <p className="text-sm text-gray-500 mt-1">Add a new customer to your database</p>
        </div>
      </div>

      <div className="card p-6">
        <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label htmlFor="contactName" className="label">Contact Name *</label>
              <input id="contactName" className="input-field" {...register('contactName')} />
              {errors.contactName && <p className="mt-1 text-xs text-red-600">{errors.contactName.message}</p>}
            </div>

            <div className="md:col-span-2">
              <label htmlFor="companyName" className="label">Company Name</label>
              <input id="companyName" className="input-field" {...register('companyName')} />
            </div>

            <div>
              <label htmlFor="phone" className="label">Phone *</label>
              <input id="phone" className="input-field" {...register('phone')} />
              {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>}
            </div>

            <div>
              <label htmlFor="email" className="label">Email</label>
              <input id="email" type="email" className="input-field" {...register('email')} />
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
            </div>

            <div className="md:col-span-2">
              <label htmlFor="street" className="label">Street *</label>
              <input id="street" className="input-field" {...register('street')} />
              {errors.street && <p className="mt-1 text-xs text-red-600">{errors.street.message}</p>}
            </div>

            <div>
              <label htmlFor="postalCode" className="label">Postal Code *</label>
              <input id="postalCode" className="input-field" {...register('postalCode')} />
              {errors.postalCode && <p className="mt-1 text-xs text-red-600">{errors.postalCode.message}</p>}
            </div>

            <div>
              <label htmlFor="city" className="label">City *</label>
              <input id="city" className="input-field" {...register('city')} />
              {errors.city && <p className="mt-1 text-xs text-red-600">{errors.city.message}</p>}
            </div>

            <div className="md:col-span-2">
              <label htmlFor="notes" className="label">Notes</label>
              <textarea id="notes" rows={3} className="input-field" {...register('notes')} />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <Link href="/customers" className="btn-secondary">Cancel</Link>
            <button type="submit" disabled={mutation.isPending} className="btn-primary">
              {mutation.isPending ? 'Creating...' : 'Create Customer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
