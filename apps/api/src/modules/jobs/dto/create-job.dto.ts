import { IsString, IsOptional, IsNumber, IsDateString, IsEnum, Min, MinLength, IsUUID } from 'class-validator';

export class CreateJobDto {
  @IsUUID()
  customerId: string;

  @IsOptional()
  @IsUUID()
  assignedWorkerId?: string;

  @IsUUID()
  serviceTypeId: string;

  @IsString()
  @MinLength(3)
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsDateString()
  scheduledDate: string;

  @IsOptional()
  @IsString()
  scheduledStartTime?: string;

  @IsOptional()
  @IsString()
  scheduledEndTime?: string;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsString()
  priority?: string;

  @IsString()
  @MinLength(2)
  locationStreet: string;

  @IsString()
  @MinLength(4)
  locationPostalCode: string;

  @IsString()
  @MinLength(2)
  locationCity: string;

  @IsOptional()
  @IsString()
  internalNotes?: string;

  @IsOptional()
  @IsString()
  customerNotes?: string;

  @IsNumber()
  @Min(0)
  price: number;
}
