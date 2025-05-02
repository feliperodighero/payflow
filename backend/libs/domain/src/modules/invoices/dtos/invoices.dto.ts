import { IsUUID, IsDate, IsString, IsOptional, IsNumber, IsPositive, IsIn, IsObject, IsNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateInvoiceDto {
    @IsObject()
    @IsNotEmpty()
    customer: Record<string, any>;

    @IsObject()
    @IsOptional()
    subscription: Record<string, any>;

    @IsNumber({ maxDecimalPlaces: 2 }, { message: 'amount must be a decimal number with up to 2 decimal places' })
    @IsPositive()
    amount: number;

    @IsString()
    @IsNotEmpty()
    currency: string;

    @IsDate()
    @IsOptional()
    paidAt?: Date;

    @IsDate()
    @IsOptional()
    canceledAt?: Date;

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

    @IsString()
    @IsOptional()
    externalInvoiceId?: string;

    @IsString()
    @IsOptional()
    metadata?: Record<string, any>;
}

export class UpdateInvoiceDto extends CreateInvoiceDto { }