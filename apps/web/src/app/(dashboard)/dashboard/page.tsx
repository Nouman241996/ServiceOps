'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/auth-store';
import { StatsCard } from '@/components/ui/stats-card';
import { StatusBadge } from '@/components/ui/status-badge';
import { LoadingSpinner } from '@/components/ui/loading';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import {
  Users,
  Briefcase,
  CalendarDays,
  FileText,
  TrendingUp,
  AlertTriangle,
} from 'lucide-react';
import Link from 'next/link';
import type { DashboardStats, WorkerDashboard } from '@serviceops/shared';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'admin';

  if (isAdmin) return <AdminDashboard />;
  return <WorkerDashboardView />;
}

function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard', 'admin'],
    queryFn: () => api.get<DashboardStats>('/dashboard/admin'),
  });

  if (isLoading) return <LoadingSpinner />;
  if (!data) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Overview of your service operations</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatsCard title="Customers" value={data.totalCustomers} icon={Users} />
        <StatsCard title="Total Jobs" value={data.totalJobs} icon={Briefcase} />
        <StatsCard title="Jobs Today" value={data.jobsToday} icon={CalendarDays} />
        <StatsCard
          title="Overdue Invoices"
          value={data.overdueInvoices}
          icon={AlertTriangle}
          changeType={data.overdueInvoices > 0 ? 'negative' : 'neutral'}
        />
        <StatsCard
          title="Revenue (Month)"
          value={formatCurrency(data.revenueThisMonth)}
          icon={TrendingUp}
          changeType="positive"
        />
        <StatsCard
          title="Last Month"
          value={formatCurrency(data.revenueLastMonth)}
          icon={FileText}
        />
      </div>

      {/* Jobs by Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Jobs by Status</h2>
          <div className="space-y-3">
            {Object.entries(data.jobsByStatus).map(([status, count]) => (
              <div key={status} className="flex items-center justify-between">
                <StatusBadge status={status} />
                <span className="text-sm font-semibold text-gray-900">{count}</span>
              </div>
            ))}
            {Object.keys(data.jobsByStatus).length === 0 && (
              <p className="text-sm text-gray-500">No jobs yet</p>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h2>
          <div className="space-y-3">
            {data.recentActivity.map((log) => (
              <div key={log.id} className="flex items-start gap-3 text-sm">
                <div className="w-2 h-2 bg-primary-500 rounded-full mt-1.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-gray-900">{log.message}</p>
                  <p className="text-xs text-gray-500">
                    {(log as any).user?.firstName} {(log as any).user?.lastName} &middot;{' '}
                    {formatDateTime(log.createdAt)}
                  </p>
                </div>
              </div>
            ))}
            {data.recentActivity.length === 0 && (
              <p className="text-sm text-gray-500">No recent activity</p>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <Link href="/customers/new" className="btn-primary">
            <Users className="h-4 w-4" /> New Customer
          </Link>
          <Link href="/jobs/new" className="btn-primary">
            <Briefcase className="h-4 w-4" /> New Job
          </Link>
          <Link href="/calendar" className="btn-secondary">
            <CalendarDays className="h-4 w-4" /> View Calendar
          </Link>
          <Link href="/invoices" className="btn-secondary">
            <FileText className="h-4 w-4" /> Invoices
          </Link>
        </div>
      </div>
    </div>
  );
}

function WorkerDashboardView() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard', 'worker'],
    queryFn: () => api.get<WorkerDashboard>('/dashboard/worker'),
  });

  if (isLoading) return <LoadingSpinner />;
  if (!data) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Your assigned jobs and schedule</p>
      </div>

      {/* Today's Jobs */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Today&apos;s Jobs ({data.todayJobs.length})
        </h2>
        {data.todayJobs.length === 0 ? (
          <p className="text-sm text-gray-500">No jobs scheduled for today</p>
        ) : (
          <div className="space-y-3">
            {data.todayJobs.map((job) => (
              <Link
                key={job.id}
                href={`/jobs/${job.id}`}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div>
                  <p className="font-medium text-gray-900">{job.title}</p>
                  <p className="text-sm text-gray-500">
                    {(job as any).customer?.contactName} &middot;{' '}
                    {job.scheduledStartTime || 'No time set'}
                  </p>
                </div>
                <StatusBadge status={job.status} />
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Upcoming Jobs */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Upcoming Jobs</h2>
        {data.upcomingJobs.length === 0 ? (
          <p className="text-sm text-gray-500">No upcoming jobs</p>
        ) : (
          <div className="space-y-3">
            {data.upcomingJobs.map((job) => (
              <Link
                key={job.id}
                href={`/jobs/${job.id}`}
                className="flex items-center justify-between p-3 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div>
                  <p className="font-medium text-gray-900 text-sm">{job.title}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(job.scheduledDate).toLocaleDateString('de-DE')}
                  </p>
                </div>
                <StatusBadge status={job.priority} />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
