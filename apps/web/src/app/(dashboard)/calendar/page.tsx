'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { StatusBadge } from '@/components/ui/status-badge';
import { LoadingSpinner } from '@/components/ui/loading';
import { EmptyState } from '@/components/ui/empty-state';
import { formatCurrency } from '@/lib/utils';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import type { JobDto } from '@serviceops/shared';

function getWeekDates(baseDate: Date): Date[] {
  const start = new Date(baseDate);
  const day = start.getDay();
  const diff = start.getDate() - day + (day === 0 ? -6 : 1);
  start.setDate(diff);
  start.setHours(0, 0, 0, 0);

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    return d;
  });
}

function formatDateStr(d: Date): string {
  return d.toISOString().split('T')[0];
}

export default function CalendarPage() {
  const [baseDate, setBaseDate] = useState(new Date());
  const weekDates = getWeekDates(baseDate);

  const dateFrom = formatDateStr(weekDates[0]);
  const dateTo = formatDateStr(weekDates[6]);

  const { data: jobs, isLoading } = useQuery({
    queryKey: ['calendar', dateFrom, dateTo],
    queryFn: () => api.get<JobDto[]>(`/jobs/calendar?dateFrom=${dateFrom}&dateTo=${dateTo}`),
  });

  const goToPrev = () => {
    const d = new Date(baseDate);
    d.setDate(d.getDate() - 7);
    setBaseDate(d);
  };

  const goToNext = () => {
    const d = new Date(baseDate);
    d.setDate(d.getDate() + 7);
    setBaseDate(d);
  };

  const goToToday = () => setBaseDate(new Date());

  const getJobsForDate = (date: Date) => {
    if (!jobs) return [];
    const dateStr = formatDateStr(date);
    return jobs.filter((j) => j.scheduledDate.startsWith(dateStr));
  };

  const today = formatDateStr(new Date());

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Calendar</h1>
          <p className="text-sm text-gray-500 mt-1">Week view of scheduled jobs</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={goToPrev} className="btn-secondary p-2">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button onClick={goToToday} className="btn-secondary text-sm">
            Today
          </button>
          <button onClick={goToNext} className="btn-secondary p-2">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid grid-cols-7 gap-3">
          {weekDates.map((date) => {
            const dateStr = formatDateStr(date);
            const isToday = dateStr === today;
            const dayJobs = getJobsForDate(date);

            return (
              <div key={dateStr} className={`card ${isToday ? 'ring-2 ring-primary-500' : ''}`}>
                <div className={`px-3 py-2 border-b text-center ${isToday ? 'bg-primary-50' : 'bg-gray-50'}`}>
                  <p className="text-xs text-gray-500 uppercase">
                    {date.toLocaleDateString('en-US', { weekday: 'short' })}
                  </p>
                  <p className={`text-lg font-bold ${isToday ? 'text-primary-700' : 'text-gray-900'}`}>
                    {date.getDate()}
                  </p>
                  <p className="text-xs text-gray-400">
                    {date.toLocaleDateString('de-DE', { month: 'short' })}
                  </p>
                </div>
                <div className="p-2 space-y-2 min-h-[200px]">
                  {dayJobs.length === 0 ? (
                    <p className="text-xs text-gray-400 text-center py-4">No jobs</p>
                  ) : (
                    dayJobs.map((job) => (
                      <Link
                        key={job.id}
                        href={`/jobs/${job.id}`}
                        className="block p-2 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors"
                      >
                        <p className="text-xs font-medium text-gray-900 truncate">{job.title}</p>
                        {job.scheduledStartTime && (
                          <p className="text-xs text-gray-500">{job.scheduledStartTime}</p>
                        )}
                        <div className="flex items-center gap-1 mt-1">
                          <StatusBadge status={job.status} />
                        </div>
                      </Link>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
