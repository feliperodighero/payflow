import { IsString, IsEmail, IsUUID, IsOptional, IsIn } from 'class-validator';

export class CreateOrganizationDto {
    @IsString()
    name: string;

    @IsEmail()
    email: string;

    @IsString()
    phone: string;

    @IsIn(['cnpj', 'ein', 'vat'])
    docType: string;

    @IsString()
    document: string;

    @IsString()
    country: string;

    @IsOptional()
    @IsIn(['active', 'inactive', 'suspended'])
    status: string;
}

export class UpdateOrganizationDto extends CreateOrganizationDto { }