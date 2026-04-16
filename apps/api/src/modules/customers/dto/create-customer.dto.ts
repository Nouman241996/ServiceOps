import { IsString, IsOptional, IsEmail, MinLength, MaxLength } from 'class-validator';

export class CreateCustomerDto {
  @IsOptional()
  @IsString()
  companyName?: string;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  contactName: string;

  @IsString()
  @MinLength(5)
  phone: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsString()
  @MinLength(2)
  street: string;

  @IsString()
  @MinLength(4)
  @MaxLength(10)
  postalCode: string;

  @IsString()
  @MinLength(2)
  city: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
