import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { CustomersModule } from './modules/customers/customers.module';
import { ServiceTypesModule } from './modules/service-types/service-types.module';
import { JobsModule } from './modules/jobs/jobs.module';
import { InvoicesModule } from './modules/invoices/invoices.module';
import { WorkersModule } from './modules/workers/workers.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { CronModule } from './modules/cron/cron.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    PrismaModule,
    AuthModule,
    CustomersModule,
    ServiceTypesModule,
    JobsModule,
    InvoicesModule,
    WorkersModule,
    DashboardModule,
    CronModule,
  ],
})
export class AppModule {}
