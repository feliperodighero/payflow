import { IsString, IsEmail, IsUUID, IsOptional, IsIn } from 'class-validator';

export class CreateOrganizationDto {
    @IsString()
    name: string;

    @IsEmail()
    email: string;

    @IsString()
    phone: string;

    @IsIn(['cnpj', 'ein', 'vat'])
    taxIdType: string;

    @IsString()
    taxId: string;

    @IsString()
    country: string;

    @IsOptional()
    @IsIn(['active', 'inactive', 'suspended'])
    status: string;
}

export class UpdateOrganizationDto extends CreateOrganizationDto { }