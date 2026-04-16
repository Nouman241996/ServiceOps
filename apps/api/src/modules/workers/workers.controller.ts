import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { WorkersService } from './workers.service';
import { CreateWorkerDto } from './dto/create-worker.dto';

@Controller('workers')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class WorkersController {
  constructor(private workersService: WorkersService) {}

  @Get()
  findAll() {
    return this.workersService.findAll();
  }

  @Post()
  @Roles('admin')
  create(@Body() dto: CreateWorkerDto) {
    return this.workersService.create(dto);
  }

  @Get(':id/jobs')
  getWorkerJobs(@Param('id') id: string, @Query('status') status?: string) {
    return this.workersService.getWorkerJobs(id, status);
  }
}
