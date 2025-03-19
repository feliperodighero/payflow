import { IsString, IsUUID, IsDecimal, IsIn } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateProductDto {
    @IsUUID()
    organizationId: string;

    @IsString()
    name: string;

    @IsString()
    description: string;

    @Type(() => Number)
    @IsDecimal()
    price: number;

    @IsString()
    gateway: string;

    @IsIn(['BRL', 'USD', 'EUR'])
    currency: string;

    @IsIn(['cartao', 'boleto', 'pix'])
    paymentMethod: string;

    @IsIn(['monthly', 'yearly', 'one-time'])
    billingCycle: string;
}

export class UpdateProductDto extends CreateProductDto { }