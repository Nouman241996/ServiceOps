import { IsString, IsIn } from 'class-validator';

export class UpdateJobStatusDto {
  @IsString()
  @IsIn(['draft', 'scheduled', 'assigned', 'in_progress', 'completed', 'cancelled', 'invoiced'])
  status: string;
}
