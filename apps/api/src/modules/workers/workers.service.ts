import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateWorkerDto } from './dto/create-worker.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class WorkersService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateWorkerDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('A user with this email already exists');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const worker = await this.prisma.user.create({
      data: {
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: dto.email,
        passwordHash,
        phone: dto.phone,
        role: 'worker',
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        phone: true,
        isActive: true,
        createdAt: true,
      },
    });

    return worker;
  }

  async findAll() {
    return this.prisma.user.findMany({
      where: { role: 'worker', isActive: true },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        phone: true,
        isActive: true,
        createdAt: true,
        _count: { select: { assignedJobs: true } },
      },
      orderBy: { firstName: 'asc' },
    });
  }

  async getWorkerJobs(workerId: string, status?: string) {
    const where: any = { assignedWorkerId: workerId };
    if (status) where.status = status;

    return this.prisma.job.findMany({
      where,
      include: {
        customer: true,
        serviceType: true,
      },
      orderBy: { scheduledDate: 'asc' },
    });
  }
}
