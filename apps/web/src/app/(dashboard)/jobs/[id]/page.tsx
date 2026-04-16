'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import { StatusBadge } from '@/components/ui/status-badge';
import { LoadingSpinner } from '@/components/ui/loading';
import { formatDate, formatDateTime, formatCurrency } from '@/lib/utils';
import {
  ArrowLeft,
  Edit,
  MapPin,
  Clock,
  User,
  FileText,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import type { JobDto } from '@serviceops/shared';

const STATUS_TRANSITIONS: Record<string, string[]> = {
  draft: ['scheduled', 'cancelled'],
  scheduled: ['assigned', 'in_progress', 'cancelled'],
  assigned: ['in_progress', 'cancelled'],
  in_progress: ['completed', 'cancelled'],
  completed: ['invoiced'],
  cancelled: [],
  invoiced: [],
};

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();

  const { data: job, isLoading } = useQuery({
    queryKey: ['job', id],
    queryFn: () => api.get<any>(`/jobs/${id}`),
  });

  const statusMutation = useMutation({
    mutationFn: (status: string) => api.patch(`/jobs/${id}/status`, { status }),
    onSuccess: () => {
      toast.success('Status updated');
      queryClient.invalidateQueries({ queryKey: ['job', id] });
    },
    onError: (err: any) => toast.error(err.message),
  });

  const invoiceMutation = useMutation({
    mutationFn: () => api.post(`/invoices/from-job/${id}`),
    onSuccess: () => {
      toast.success('Invoice created');
      queryClient.invalidateQueries({ queryKey: ['job', id] });
    },
    onError: (err: any) => toast.error(err.message),
  });

  if (isLoading) return <LoadingSpinner />;
  if (!job) return null;

  const nextStatuses = STATUS_TRANSITIONS[job.status] || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <Link href="/jobs" className="p-2 hover:bg-gray-100 rounded-lg">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">{job.title}</h1>
              <StatusBadge status={job.status} />
              <StatusBadge status={job.priority} />
            </div>
            <p className="text-sm text-gray-500 font-mono mt-1">{job.jobNumber}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {nextStatuses.map((status) => (
            <button
              key={status}
              onClick={() => statusMutation.mutate(status)}
              disabled={statusMutation.isPending}
              className={
                status === 'completed'
                  ? 'btn-primary'
                  : status === 'cancelled'
                  ? 'btn-danger'
                  : 'btn-secondary'
              }
            >
              {status === 'completed' && <CheckCircle className="h-4 w-4" />}
              {status === 'cancelled' && <XCircle className="h-4 w-4" />}
              {status.replace('_', ' ').replace(/^\w/, (c) => c.toUpperCase())}
            </button>
          ))}
          {job.status === 'completed' && !job.isInvoiced && (
            <button
              onClick={() => invoiceMutation.mutate()}
              disabled={invoiceMutation.isPending}
              className="btn-primary"
            >
              <FileText className="h-4 w-4" /> Create Invoice
            </button>
          )}
          <Link href={`/jobs/${id}/edit`} className="btn-secondary">
            <Edit className="h-4 w-4" /> Edit
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6">
            <h2 className="text-lg font-semibold mb-4">Job Details</h2>
            {job.description && (
              <p className="text-sm text-gray-700 mb-4">{job.description}</p>
            )}
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Service Type</p>
                <p className="font-medium">{job.serviceType?.name}</p>
              </div>
              <div>
                <p className="text-gray-500">Price</p>
                <p className="font-medium">{formatCurrency(job.price)}</p>
              </div>
              <div>
                <p className="text-gray-500">Scheduled Date</p>
                <p className="font-medium">{formatDate(job.scheduledDate)}</p>
              </div>
              <div>
                <p className="text-gray-500">Time</p>
                <p className="font-medium">
                  {job.scheduledStartTime || '—'} — {job.scheduledEndTime || '—'}
                </p>
              </div>
            </div>
          </div>

          {/* Notes */}
          {(job.internalNotes || job.customerNotes) && (
            <div className="card p-6">
              <h2 className="text-lg font-semibold mb-4">Notes</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {job.internalNotes && (
                  <div>
                    <p className="text-sm text-gray-500 font-medium mb-1">Internal</p>
                    <p className="text-sm text-gray-700 bg-yellow-50 p-3 rounded-lg">{job.internalNotes}</p>
                  </div>
                )}
                {job.customerNotes && (
                  <div>
                    <p className="text-sm text-gray-500 font-medium mb-1">Customer</p>
                    <p className="text-sm text-gray-700 bg-blue-50 p-3 rounded-lg">{job.customerNotes}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Activity Log */}
          <div className="card p-6">
            <h2 className="text-lg font-semibold mb-4">Activity Log</h2>
            {job.activityLogs?.length === 0 ? (
              <p className="text-sm text-gray-500">No activity yet</p>
            ) : (
              <div className="space-y-3">
                {job.activityLogs?.map((log: any) => (
                  <div key={log.id} className="flex items-start gap-3 text-sm">
                    <div className="w-2 h-2 bg-primary-500 rounded-full mt-1.5 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-gray-900">{log.message}</p>
                      <p className="text-xs text-gray-500">
                        {log.user?.firstName} {log.user?.lastName} &middot;{' '}
                        {formatDateTime(log.createdAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Customer */}
          <div className="card p-6">
            <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">Customer</h3>
            <Link href={`/customers/${job.customer?.id}`} className="hover:underline">
              <p className="font-medium">{job.customer?.contactName}</p>
              {job.customer?.companyName && (
                <p className="text-sm text-gray-500">{job.customer.companyName}</p>
              )}
            </Link>
          </div>

          {/* Worker */}
          <div className="card p-6">
            <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">Assigned Worker</h3>
            {job.assignedWorker ? (
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-gray-400" />
                <span className="text-sm font-medium">
                  {job.assignedWorker.firstName} {job.assignedWorker.lastName}
                </span>
              </div>
            ) : (
              <p className="text-sm text-gray-500">Unassigned</p>
            )}
          </div>

          {/* Location */}
          <div className="card p-6">
            <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">Location</h3>
            <div className="flex items-start gap-2">
              <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
              <div className="text-sm">
                <p>{job.locationStreet}</p>
                <p>{job.locationPostalCode} {job.locationCity}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
