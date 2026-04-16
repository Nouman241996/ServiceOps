'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { DataTable } from '@/components/ui/data-table';
import { SearchInput } from '@/components/ui/search-input';
import { Pagination } from '@/components/ui/pagination';
import { StatusBadge } from '@/components/ui/status-badge';
import { EmptyState } from '@/components/ui/empty-state';
import { TableSkeleton } from '@/components/ui/loading';
import { formatDate, formatCurrency } from '@/lib/utils';
import type { PaginatedResponse, InvoiceDto } from '@serviceops/shared';

const STATUS_OPTIONS = [
  { value: '', label: 'All Status' },
  { value: 'draft', label: 'Draft' },
  { value: 'sent', label: 'Sent' },
  { value: 'paid', label: 'Paid' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function InvoicesPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['invoices', page, search, status],
    queryFn: () => {
      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('limit', '20');
      if (search) params.set('search', search);
      if (status) params.set('status', status);
      return api.get<PaginatedResponse<InvoiceDto>>(`/invoices?${params}`);
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.patch(`/invoices/${id}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
    },
  });

  const downloadPdf = async (id: string, invoiceNumber: string) => {
    try {
      const blob = await api.get<Blob>(`/invoices/${id}/pdf`);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${invoiceNumber}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      console.error('PDF download failed:', err);
    }
  };

  const columns = [
    {
      header: 'Invoice #',
      accessor: (row: InvoiceDto) => (
        <span className="font-mono text-xs">{row.invoiceNumber}</span>
      ),
    },
    {
      header: 'Customer',
      accessor: (row: InvoiceDto) => (row.customer as any)?.contactName || '—',
    },
    {
      header: 'Job',
      accessor: (row: InvoiceDto) => (
        <span className="font-mono text-xs text-gray-500">
          {(row.job as any)?.jobNumber}
        </span>
      ),
    },
    {
      header: 'Issue Date',
      accessor: (row: InvoiceDto) => formatDate(row.issueDate),
    },
    {
      header: 'Due Date',
      accessor: (row: InvoiceDto) => formatDate(row.dueDate),
    },
    {
      header: 'Amount',
      accessor: (row: InvoiceDto) => (
        <span className="font-medium">{formatCurrency(row.totalAmount)}</span>
      ),
      className: 'text-right',
    },
    {
      header: 'Status',
      accessor: (row: InvoiceDto) => <StatusBadge status={row.status} />,
    },
    {
      header: '',
      accessor: (row: InvoiceDto) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            downloadPdf(row.id, row.invoiceNumber);
          }}
          className="text-xs text-primary-600 hover:underline"
        >
          PDF
        </button>
      ),
      className: 'w-12',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Invoices</h1>
        <p className="text-sm text-gray-500 mt-1">{data?.total ?? 0} invoices total</p>
      </div>

      <div className="card">
        <div className="p-4 border-b border-gray-200 flex flex-wrap items-center gap-3">
          <div className="flex-1 min-w-[200px]">
            <SearchInput
              value={search}
              onChange={(v) => { setSearch(v); setPage(1); }}
              placeholder="Search invoices..."
            />
          </div>
          <select
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            className="input-field w-auto"
          >
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        {isLoading ? (
          <TableSkeleton cols={7} />
        ) : !data || data.data.length === 0 ? (
          <EmptyState
            title="No invoices found"
            description="Invoices are created from completed jobs"
          />
        ) : (
          <>
            <DataTable
              columns={columns}
              data={data.data}
              keyAccessor="id"
              onRowClick={(row) => router.push(`/invoices/${row.id}`)}
            />
            <Pagination page={page} totalPages={data.totalPages} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
