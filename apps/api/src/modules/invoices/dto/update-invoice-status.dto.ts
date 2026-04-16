import { IsString, IsIn } from 'class-validator';

export class UpdateInvoiceStatusDto {
  @IsString()
  @IsIn(['draft', 'sent', 'paid', 'overdue', 'cancelled'])
  status: string;
}
