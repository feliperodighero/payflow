import { IsString, IsUUID, IsPositive, IsIn, IsObject, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateProductDto {
    @IsObject()
    organization: Record<string, any>;

    @IsString()
    name: string;

    @IsString()
    description: string;

    @IsNumber({ maxDecimalPlaces: 2 }, { message: 'price must be a decimal number with up to 2 decimal places' })
    @IsPositive()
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