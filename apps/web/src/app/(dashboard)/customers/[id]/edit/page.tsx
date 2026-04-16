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

const customerSchema = z.object({
  companyName: z.string().optional(),
  contactName: z.string().min(2),
  phone: z.string().min(5),
  email: z.string().email().optional().or(z.literal('')),
  street: z.string().min(2),
  postalCode: z.string().min(4).max(10),
  city: z.string().min(2),
  notes: z.string().optional(),
});

type CustomerForm = z.infer<typeof customerSchema>;

export default function EditCustomerPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: customer, isLoading } = useQuery({
    queryKey: ['customer', id],
    queryFn: () => api.get<any>(`/customers/${id}`),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CustomerForm>({
    resolver: zodResolver(customerSchema),
    values: customer
      ? {
          companyName: customer.companyName || '',
          contactName: customer.contactName,
          phone: customer.phone,
          email: customer.email || '',
          street: customer.street,
          postalCode: customer.postalCode,
          city: customer.city,
          notes: customer.notes || '',
        }
      : undefined,
  });

  const mutation = useMutation({
    mutationFn: (data: CustomerForm) => api.patch(`/customers/${id}`, data),
    onSuccess: () => {
      toast.success('Customer updated');
      queryClient.invalidateQueries({ queryKey: ['customer', id] });
      router.push(`/customers/${id}`);
    },
    onError: (err: any) => toast.error(err.message),
  });

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href={`/customers/${id}`} className="p-2 hover:bg-gray-100 rounded-lg">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Edit Customer</h1>
      </div>

      <div className="card p-6">
        <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label className="label">Contact Name *</label>
              <input className="input-field" {...register('contactName')} />
              {errors.contactName && <p className="mt-1 text-xs text-red-600">{errors.contactName.message}</p>}
            </div>
            <div className="md:col-span-2">
              <label className="label">Company Name</label>
              <input className="input-field" {...register('companyName')} />
            </div>
            <div>
              <label className="label">Phone *</label>
              <input className="input-field" {...register('phone')} />
              {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>}
            </div>
            <div>
              <label className="label">Email</label>
              <input type="email" className="input-field" {...register('email')} />
            </div>
            <div className="md:col-span-2">
              <label className="label">Street *</label>
              <input className="input-field" {...register('street')} />
              {errors.street && <p className="mt-1 text-xs text-red-600">{errors.street.message}</p>}
            </div>
            <div>
              <label className="label">Postal Code *</label>
              <input className="input-field" {...register('postalCode')} />
            </div>
            <div>
              <label className="label">City *</label>
              <input className="input-field" {...register('city')} />
            </div>
            <div className="md:col-span-2">
              <label className="label">Notes</label>
              <textarea rows={3} className="input-field" {...register('notes')} />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Link href={`/customers/${id}`} className="btn-secondary">Cancel</Link>
            <button type="submit" disabled={mutation.isPending} className="btn-primary">
              {mutation.isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
