import { IsString, IsEmail, IsUUID } from 'class-validator';

export class CreateCustomerDto {
    @IsUUID()
    organizationId: string;

    @IsString()
    name: string;

    @IsEmail()
    email: string;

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