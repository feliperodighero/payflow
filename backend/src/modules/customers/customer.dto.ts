import { IsString, IsEmail, IsUUID, IsOptional, IsObject } from 'class-validator';

export class CreateCustomerDto {
    @IsString()
    name: string;

    @IsEmail()
    email: string;

    @IsOptional()
    @IsString()
    phone: string;

    @IsString()
    country: string;

    @IsString()
    taxIdType: string;

    @IsString()
    taxId: string;
}

export class UpdateCustomerDto extends CreateCustomerDto { }