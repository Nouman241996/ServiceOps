import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateJobDto } from './dto/create-job.dto';
import { UpdateJobDto } from './dto/update-job.dto';
import { generateJobNumber, paginate, paginatedResponse } from '../../common/utils';
import { parse } from 'csv-parse/sync';

@Injectable()
export class JobsService {
  constructor(private prisma: PrismaService) {}

  async findAll(filters: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    priority?: string;
    assignedWorkerId?: string;
    customerId?: string;
    dateFrom?: string;
    dateTo?: string;
  }) {
    const { page = 1, limit = 20, search, status, priority, assignedWorkerId, customerId, dateFrom, dateTo } = filters;
    const { take, skip } = paginate(page, limit);

    const where: any = {};

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { jobNumber: { contains: search, mode: 'insensitive' } },
        { customer: { contactName: { contains: search, mode: 'insensitive' } } },
      ];
    }

    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (assignedWorkerId) where.assignedWorkerId = assignedWorkerId;
    if (customerId) where.customerId = customerId;

    if (dateFrom || dateTo) {
      where.scheduledDate = {};
      if (dateFrom) where.scheduledDate.gte = new Date(dateFrom);
      if (dateTo) where.scheduledDate.lte = new Date(dateTo);
    }

    const [data, total] = await Promise.all([
      this.prisma.job.findMany({
        where,
        include: {
          customer: true,
          assignedWorker: { select: { id: true, firstName: true, lastName: true, email: true, role: true, phone: true, isActive: true, createdAt: true } },
          serviceType: true,
        },
        orderBy: { scheduledDate: 'desc' },
        take,
        skip,
      }),
      this.prisma.job.count({ where }),
    ]);

    return paginatedResponse(data, total, page, take);
  }

  async findOne(id: string) {
    const job = await this.prisma.job.findUnique({
      where: { id },
      include: {
        customer: true,
        assignedWorker: { select: { id: true, firstName: true, lastName: true, email: true, role: true, phone: true, isActive: true, createdAt: true } },
        serviceType: true,
        activityLogs: {
          include: {
            user: { select: { id: true, firstName: true, lastName: true, email: true, role: true, phone: true, isActive: true, createdAt: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!job) {
      throw new NotFoundException('Job not found');
    }

    return job;
  }

  async create(dto: CreateJobDto, userId: string) {
    const jobNumber = generateJobNumber();
    // Ensure unique job number
    const existing = await this.prisma.job.findUnique({ where: { jobNumber } });
    const finalJobNumber = existing ? generateJobNumber() : jobNumber;

    const job = await this.prisma.job.create({
      data: {
        ...dto,
        jobNumber: finalJobNumber,
        scheduledDate: new Date(dto.scheduledDate),
      },
      include: {
        customer: true,
        assignedWorker: { select: { id: true, firstName: true, lastName: true, email: true, role: true, phone: true, isActive: true, createdAt: true } },
        serviceType: true,
      },
    });

    await this.prisma.jobActivityLog.create({
      data: {
        jobId: job.id,
        userId,
        action: 'created',
        message: `Job ${job.jobNumber} created`,
      },
    });

    return job;
  }

  async update(id: string, dto: UpdateJobDto, userId: string) {
    await this.findOne(id);

    const data: any = { ...dto };
    if (dto.scheduledDate) {
      data.scheduledDate = new Date(dto.scheduledDate);
    }

    const job = await this.prisma.job.update({
      where: { id },
      data,
      include: {
        customer: true,
        assignedWorker: { select: { id: true, firstName: true, lastName: true, email: true, role: true, phone: true, isActive: true, createdAt: true } },
        serviceType: true,
      },
    });

    await this.prisma.jobActivityLog.create({
      data: {
        jobId: id,
        userId,
        action: 'updated',
        message: `Job ${job.jobNumber} updated`,
      },
    });

    return job;
  }

  async updateStatus(id: string, status: string, userId: string) {
    const job = await this.findOne(id);

    const updated = await this.prisma.job.update({
      where: { id },
      data: { status },
    });

    await this.prisma.jobActivityLog.create({
      data: {
        jobId: id,
        userId,
        action: 'status_changed',
        message: `Status changed from "${job.status}" to "${status}"`,
      },
    });

    return updated;
  }

  async getCalendar(dateFrom: string, dateTo: string, workerId?: string) {
    const where: any = {
      scheduledDate: {
        gte: new Date(dateFrom),
        lte: new Date(dateTo),
      },
      status: { notIn: ['cancelled'] },
    };

    if (workerId) {
      where.assignedWorkerId = workerId;
    }

    return this.prisma.job.findMany({
      where,
      include: {
        customer: true,
        assignedWorker: { select: { id: true, firstName: true, lastName: true, email: true, role: true, phone: true, isActive: true, createdAt: true } },
        serviceType: true,
      },
      orderBy: [{ scheduledDate: 'asc' }, { scheduledStartTime: 'asc' }],
    });
  }

  async importCsv(fileBuffer: Buffer, userId: string) {
    const content = fileBuffer.toString('utf-8');
    let records: any[];
    try {
      records = parse(content, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
      });
    } catch {
      throw new BadRequestException('Invalid CSV format');
    }

    const errors: Array<{ row: number; message: string }> = [];
    let successCount = 0;

    for (let i = 0; i < records.length; i++) {
      const row = records[i];
      const rowNum = i + 2; // 1-indexed + header

      try {
        if (!row.title || !row.customerId || !row.serviceTypeId || !row.scheduledDate) {
          errors.push({ row: rowNum, message: 'Missing required fields: title, customerId, serviceTypeId, scheduledDate' });
          continue;
        }

        const customer = await this.prisma.customer.findUnique({ where: { id: row.customerId } });
        if (!customer) {
          errors.push({ row: rowNum, message: `Customer not found: ${row.customerId}` });
          continue;
        }

        const serviceType = await this.prisma.serviceType.findUnique({ where: { id: row.serviceTypeId } });
        if (!serviceType) {
          errors.push({ row: rowNum, message: `Service type not found: ${row.serviceTypeId}` });
          continue;
        }

        await this.prisma.job.create({
          data: {
            jobNumber: generateJobNumber(),
            customerId: row.customerId,
            serviceTypeId: row.serviceTypeId,
            title: row.title,
            description: row.description || null,
            scheduledDate: new Date(row.scheduledDate),
            scheduledStartTime: row.scheduledStartTime || null,
            scheduledEndTime: row.scheduledEndTime || null,
            status: row.status || 'draft',
            priority: row.priority || 'medium',
            locationStreet: row.locationStreet || customer.street,
            locationPostalCode: row.locationPostalCode || customer.postalCode,
            locationCity: row.locationCity || customer.city,
            price: parseFloat(row.price) || serviceType.defaultPrice,
            assignedWorkerId: row.assignedWorkerId || null,
          },
        });

        successCount++;
      } catch (err: any) {
        errors.push({ row: rowNum, message: err.message || 'Unknown error' });
      }
    }

    return {
      totalRows: records.length,
      successCount,
      errorCount: errors.length,
      errors,
    };
  }
}
