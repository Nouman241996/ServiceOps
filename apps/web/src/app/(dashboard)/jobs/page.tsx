'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { DataTable } from '@/components/ui/data-table';
import { SearchInput } from '@/components/ui/search-input';
import { Pagination } from '@/components/ui/pagination';
import { StatusBadge } from '@/components/ui/status-badge';
import { EmptyState } from '@/components/ui/empty-state';
import { TableSkeleton } from '@/components/ui/loading';
import { formatDate, formatCurrency } from '@/lib/utils';
import { Plus, Upload } from 'lucide-react';
import Link from 'next/link';
import type { PaginatedResponse, JobDto } from '@serviceops/shared';

const STATUS_OPTIONS = [
  { value: '', label: 'All Status' },
  { value: 'draft', label: 'Draft' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'assigned', label: 'Assigned' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'invoiced', label: 'Invoiced' },
];

const PRIORITY_OPTIONS = [
  { value: '', label: 'All Priority' },
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

export default function JobsPage() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['jobs', page, search, status, priority],
    queryFn: () => {
      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('limit', '20');
      if (search) params.set('search', search);
      if (status) params.set('status', status);
      if (priority) params.set('priority', priority);
      return api.get<PaginatedResponse<JobDto>>(`/jobs?${params}`);
    },
  });

  const columns = [
    {
      header: 'Job #',
      accessor: (row: JobDto) => (
        <span className="font-mono text-xs text-gray-500">{row.jobNumber}</span>
      ),
    },
    {
      header: 'Title',
      accessor: (row: JobDto) => (
        <div>
          <p className="font-medium text-gray-900">{row.title}</p>
          <p className="text-xs text-gray-500">{(row.customer as any)?.contactName}</p>
        </div>
      ),
    },
    {
      header: 'Date',
      accessor: (row: JobDto) => formatDate(row.scheduledDate),
    },
    {
      header: 'Worker',
      accessor: (row: JobDto) =>
        row.assignedWorker
          ? `${row.assignedWorker.firstName} ${row.assignedWorker.lastName}`
          : '—',
    },
    {
      header: 'Status',
      accessor: (row: JobDto) => <StatusBadge status={row.status} />,
    },
    {
      header: 'Priority',
      accessor: (row: JobDto) => <StatusBadge status={row.priority} />,
    },
    {
      header: 'Price',
      accessor: (row: JobDto) => formatCurrency(row.price),
      className: 'text-right',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Jobs</h1>
          <p className="text-sm text-gray-500 mt-1">{data?.total ?? 0} jobs total</p>
        </div>
        <div className="flex gap-2">
          <Link href="/jobs/new" className="btn-primary">
            <Plus className="h-4 w-4" /> New Job
          </Link>
        </div>
      </div>

      <div className="card">
        <div className="p-4 border-b border-gray-200 flex flex-wrap items-center gap-3">
          <div className="flex-1 min-w-[200px]">
            <SearchInput
              value={search}
              onChange={(v) => { setSearch(v); setPage(1); }}
              placeholder="Search jobs..."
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
          <select
            value={priority}
            onChange={(e) => { setPriority(e.target.value); setPage(1); }}
            className="input-field w-auto"
          >
            {PRIORITY_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        {isLoading ? (
          <TableSkeleton cols={6} />
        ) : !data || data.data.length === 0 ? (
          <EmptyState
            title="No jobs found"
            description={search || status || priority ? 'Try adjusting your filters' : 'Create your first job'}
            action={
              !(search || status || priority) ? (
                <Link href="/jobs/new" className="btn-primary">
                  <Plus className="h-4 w-4" /> New Job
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
              onRowClick={(row) => router.push(`/jobs/${row.id}`)}
            />
            <Pagination page={page} totalPages={data.totalPages} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
