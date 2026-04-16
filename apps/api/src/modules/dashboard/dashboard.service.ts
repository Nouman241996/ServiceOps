import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getAdminDashboard() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const firstOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const firstOfLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);

    const [
      totalCustomers,
      totalJobs,
      jobsByStatus,
      jobsToday,
      overdueInvoices,
      revenueThisMonth,
      revenueLastMonth,
      recentActivity,
    ] = await Promise.all([
      this.prisma.customer.count({ where: { isDeleted: false } }),
      this.prisma.job.count(),
      this.prisma.job.groupBy({
        by: ['status'],
        _count: { status: true },
      }),
      this.prisma.job.count({
        where: {
          scheduledDate: { gte: today, lt: tomorrow },
        },
      }),
      this.prisma.invoice.count({
        where: {
          status: 'sent',
          dueDate: { lt: today },
        },
      }),
      this.prisma.invoice.aggregate({
        where: {
          status: 'paid',
          issueDate: { gte: firstOfMonth },
        },
        _sum: { totalAmount: true },
      }),
      this.prisma.invoice.aggregate({
        where: {
          status: 'paid',
          issueDate: { gte: firstOfLastMonth, lt: firstOfMonth },
        },
        _sum: { totalAmount: true },
      }),
      this.prisma.jobActivityLog.findMany({
        include: {
          user: { select: { id: true, firstName: true, lastName: true, email: true, role: true, phone: true, isActive: true, createdAt: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
    ]);

    const statusMap: Record<string, number> = {};
    jobsByStatus.forEach((s) => {
      statusMap[s.status] = s._count.status;
    });

    return {
      totalCustomers,
      totalJobs,
      jobsByStatus: statusMap,
      jobsToday,
      overdueInvoices,
      revenueThisMonth: revenueThisMonth._sum.totalAmount || 0,
      revenueLastMonth: revenueLastMonth._sum.totalAmount || 0,
      recentActivity,
    };
  }

  async getWorkerDashboard(workerId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [todayJobs, upcomingJobs, recentActivity] = await Promise.all([
      this.prisma.job.findMany({
        where: {
          assignedWorkerId: workerId,
          scheduledDate: { gte: today, lt: tomorrow },
          status: { notIn: ['cancelled', 'invoiced'] },
        },
        include: { customer: true, serviceType: true },
        orderBy: { scheduledStartTime: 'asc' },
      }),
      this.prisma.job.findMany({
        where: {
          assignedWorkerId: workerId,
          scheduledDate: { gt: tomorrow },
          status: { notIn: ['cancelled', 'invoiced', 'completed'] },
        },
        include: { customer: true, serviceType: true },
        orderBy: { scheduledDate: 'asc' },
        take: 10,
      }),
      this.prisma.jobActivityLog.findMany({
        where: {
          job: { assignedWorkerId: workerId },
        },
        include: {
          user: { select: { id: true, firstName: true, lastName: true, email: true, role: true, phone: true, isActive: true, createdAt: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
    ]);

    return { todayJobs, upcomingJobs, recentActivity };
  }
}
