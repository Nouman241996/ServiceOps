'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { DataTable } from '@/components/ui/data-table';
import { SearchInput } from '@/components/ui/search-input';
import { Pagination } from '@/components/ui/pagination';
import { EmptyState } from '@/components/ui/empty-state';
import { TableSkeleton } from '@/components/ui/loading';
import { formatDate } from '@/lib/utils';
import { Plus, Trash2 } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import type { PaginatedResponse, CustomerDto } from '@serviceops/shared';

export default function CustomersPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['customers', page, search],
    queryFn: () =>
      api.get<PaginatedResponse<CustomerDto>>(
        `/customers?page=${page}&limit=20&search=${encodeURIComponent(search)}`,
      ),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/customers/${id}`),
    onSuccess: () => {
      toast.success('Customer deleted');
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
    onError: (err: any) => toast.error(err.message),
  });

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this customer?')) {
      deleteMutation.mutate(id);
    }
  };

  const columns = [
    {
      header: 'Name',
      accessor: (row: CustomerDto) => (
        <div>
          <p className="font-medium text-gray-900">{row.contactName}</p>
          {row.companyName && (
            <p className="text-xs text-gray-500">{row.companyName}</p>
          )}
        </div>
      ),
    },
    { header: 'Phone', accessor: 'phone' as keyof CustomerDto },
    { header: 'Email', accessor: 'email' as keyof CustomerDto },
    {
      header: 'Location',
      accessor: (row: CustomerDto) => `${row.postalCode} ${row.city}`,
    },
    {
      header: 'Created',
      accessor: (row: CustomerDto) => formatDate(row.createdAt),
    },
    {
      header: '',
      accessor: (row: CustomerDto) => (
        <button
          onClick={(e) => handleDelete(row.id, e)}
          className="p-1 text-gray-400 hover:text-red-500 transition-colors"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      ),
      className: 'w-10',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
          <p className="text-sm text-gray-500 mt-1">
            {data?.total ?? 0} customers total
          </p>
        </div>
        <Link href="/customers/new" className="btn-primary">
          <Plus className="h-4 w-4" /> Add Customer
        </Link>
      </div>

      <div className="card">
        <div className="p-4 border-b border-gray-200">
          <SearchInput
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Search customers..."
          />
        </div>

        {isLoading ? (
          <TableSkeleton />
        ) : !data || data.data.length === 0 ? (
          <EmptyState
            title="No customers found"
            description={search ? 'Try adjusting your search' : 'Get started by adding your first customer'}
            action={
              !search ? (
                <Link href="/customers/new" className="btn-primary">
                  <Plus className="h-4 w-4" /> Add Customer
                </Link>
              ) : undefined
            }
          />
        ) : (
          <>
            <DataTable
              columns={columns}
              data={data.data}
              keyAccessor="id"
              onRowClick={(row) => router.push(`/customers/${row.id}`)}
            />
            <Pagination
              page={page}
              totalPages={data.totalPages}
              onPageChange={setPage}
            />
          </>
        )}
      </div>
    </div>
  );
}
