'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api } from '@/lib/api';
import { DataTable } from '@/components/ui/data-table';
import { Modal } from '@/components/ui/modal';
import { EmptyState } from '@/components/ui/empty-state';
import { TableSkeleton } from '@/components/ui/loading';
import { formatCurrency } from '@/lib/utils';
import { Plus, Edit2 } from 'lucide-react';
import toast from 'react-hot-toast';
import type { ServiceTypeDto } from '@serviceops/shared';

const serviceSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  description: z.string().optional(),
  defaultPrice: z.coerce.number().min(0),
  estimatedDurationMinutes: z.coerce.number().min(1),
});

type ServiceForm = z.infer<typeof serviceSchema>;

export default function ServicesPage() {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<ServiceTypeDto | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['service-types'],
    queryFn: () => api.get<ServiceTypeDto[]>('/service-types'),
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ServiceForm>({
    resolver: zodResolver(serviceSchema),
    values: editItem
      ? {
          name: editItem.name,
          description: editItem.description || '',
          defaultPrice: editItem.defaultPrice,
          estimatedDurationMinutes: editItem.estimatedDurationMinutes,
        }
      : undefined,
  });

  const createMutation = useMutation({
    mutationFn: (data: ServiceForm) =>
      editItem
        ? api.patch(`/service-types/${editItem.id}`, data)
        : api.post('/service-types', data),
    onSuccess: () => {
      toast.success(editItem ? 'Service updated' : 'Service created');
      queryClient.invalidateQueries({ queryKey: ['service-types'] });
      closeModal();
    },
    onError: (err: any) => toast.error(err.message),
  });

  const closeModal = () => {
    setShowModal(false);
    setEditItem(null);
    reset();
  };

  const openCreate = () => {
    setEditItem(null);
    reset({ name: '', description: '', defaultPrice: 0, estimatedDurationMinutes: 60 });
    setShowModal(true);
  };

  const openEdit = (item: ServiceTypeDto) => {
    setEditItem(item);
    setShowModal(true);
  };

  const columns = [
    { header: 'Name', accessor: 'name' as keyof ServiceTypeDto },
    {
      header: 'Description',
      accessor: (row: ServiceTypeDto) => (
        <span className="text-gray-500">{row.description || '—'}</span>
      ),
    },
    {
      header: 'Price',
      accessor: (row: ServiceTypeDto) => formatCurrency(row.defaultPrice),
    },
    {
      header: 'Duration',
      accessor: (row: ServiceTypeDto) => `${row.estimatedDurationMinutes} min`,
    },
    {
      header: 'Status',
      accessor: (row: ServiceTypeDto) => (
        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${row.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
          {row.isActive ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      header: '',
      accessor: (row: ServiceTypeDto) => (
        <button
          onClick={(e) => { e.stopPropagation(); openEdit(row); }}
          className="p-1 text-gray-400 hover:text-primary-600"
        >
          <Edit2 className="h-4 w-4" />
        </button>
      ),
      className: 'w-10',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Service Types</h1>
          <p className="text-sm text-gray-500 mt-1">Manage your service offerings</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" /> Add Service
        </button>
      </div>

      <div className="card">
        {isLoading ? (
          <TableSkeleton cols={5} />
        ) : !data || data.length === 0 ? (
          <EmptyState
            title="No services yet"
            description="Add your first service type"
            action={
              <button onClick={openCreate} className="btn-primary">
                <Plus className="h-4 w-4" /> Add Service
              </button>
            }
          />
        ) : (
          <DataTable columns={columns} data={data} keyAccessor="id" />
        )}
      </div>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={closeModal}
        title={editItem ? 'Edit Service Type' : 'New Service Type'}
      >
        <form onSubmit={handleSubmit((d) => createMutation.mutate(d))} className="space-y-4">
          <div>
            <label className="label">Name *</label>
            <input className="input-field" {...register('name')} />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
          </div>
          <div>
            <label className="label">Description</label>
            <textarea rows={2} className="input-field" {...register('description')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Default Price (€)</label>
              <input type="number" step="0.01" className="input-field" {...register('defaultPrice')} />
            </div>
            <div>
              <label className="label">Duration (min)</label>
              <input type="number" className="input-field" {...register('estimatedDurationMinutes')} />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={closeModal} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={createMutation.isPending} className="btn-primary">
              {createMutation.isPending ? 'Saving...' : editItem ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
