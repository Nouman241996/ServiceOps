import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class CronService {
  private readonly logger = new Logger(CronService.name);

  constructor(private prisma: PrismaService) {}

  /**
   * Nightly job: Mark overdue invoices.
   * Runs every day at 1:00 AM.
   * Checks invoices that are "sent" and past due date → marks as "overdue".
   */
  @Cron(CronExpression.EVERY_DAY_AT_1AM)
  async markOverdueInvoices() {
    this.logger.log('Running nightly overdue invoice check...');

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const result = await this.prisma.invoice.updateMany({
      where: {
        status: 'sent',
        dueDate: { lt: today },
      },
      data: { status: 'overdue' },
    });

    this.logger.log(`Marked ${result.count} invoices as overdue`);
  }

  /**
   * Nightly job: Recalculate and log dashboard metrics.
   * Simulates a data sync / internal processing workflow.
   * Runs every day at 2:00 AM.
   */
  @Cron(CronExpression.EVERY_DAY_AT_2AM)
  async recalculateMetrics() {
    this.logger.log('Running nightly metrics recalculation...');

    const [
      totalJobs,
      completedJobs,
      totalRevenue,
      activeCustomers,
    ] = await Promise.all([
      this.prisma.job.count(),
      this.prisma.job.count({ where: { status: { in: ['completed', 'invoiced'] } } }),
      this.prisma.invoice.aggregate({
        where: { status: 'paid' },
        _sum: { totalAmount: true },
      }),
      this.prisma.customer.count({ where: { isDeleted: false } }),
    ]);

    this.logger.log(
      `Metrics: ${totalJobs} jobs, ${completedJobs} completed, ` +
      `${totalRevenue._sum.totalAmount || 0}€ revenue, ${activeCustomers} customers`,
    );
  }

  /**
   * Auto-assign scheduled date jobs.
   * Runs every hour to set "scheduled" jobs with assigned workers to "assigned" status.
   */
  @Cron(CronExpression.EVERY_HOUR)
  async autoAssignStatus() {
    const result = await this.prisma.job.updateMany({
      where: {
        status: 'scheduled',
        assignedWorkerId: { not: null },
      },
      data: { status: 'assigned' },
    });

    if (result.count > 0) {
      this.logger.log(`Auto-assigned ${result.count} scheduled jobs with workers`);
    }
  }
}
