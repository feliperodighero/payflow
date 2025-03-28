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
    docType: string;

    @IsString()
    document: string;
}

export class UpdateCustomerDto extends CreateCustomerDto { }