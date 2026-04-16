import { IsString, IsNumber, IsOptional, Min, MinLength } from 'class-validator';

export class CreateServiceTypeDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsNumber()
  @Min(0)
  defaultPrice: number;

  @IsNumber()
  @Min(1)
  estimatedDurationMinutes: number;
}
