import { IsUUID, IsDate, IsString, IsOptional, IsNumber, IsPositive, IsIn, IsObject } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateInvoiceDto {
    @IsObject()
    organization: Record<string, any>;

    @IsObject()
    customer: Record<string, any>;

    @IsObject()
    @IsOptional()
    subscription: Record<string, any>;

    @IsNumber({ maxDecimalPlaces: 2 }, { message: 'amount must be a decimal number with up to 2 decimal places' })
    @IsPositive()
    amount: number;

    @Type(() => Date)
    @IsDate()
    dueDate: Date;

    @IsIn(['pending', 'paid', 'overdue', 'canceled'])
    status: string;

    @IsIn(['boleto', 'pix', 'cartão'])
    paymentMethod: string;

    @IsString()
    @IsOptional()
    gatewayReference?: string;
}

export class UpdateInvoiceDto extends CreateInvoiceDto { }