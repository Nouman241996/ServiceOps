import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateServiceTypeDto } from './dto/create-service-type.dto';
import { UpdateServiceTypeDto } from './dto/update-service-type.dto';

@Injectable()
export class ServiceTypesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.serviceType.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    const serviceType = await this.prisma.serviceType.findUnique({ where: { id } });
    if (!serviceType) {
      throw new NotFoundException('Service type not found');
    }
    return serviceType;
  }

  async create(dto: CreateServiceTypeDto) {
    return this.prisma.serviceType.create({ data: dto });
  }

  async update(id: string, dto: UpdateServiceTypeDto) {
    await this.findOne(id);
    return this.prisma.serviceType.update({
      where: { id },
      data: dto,
    });
  }
}
