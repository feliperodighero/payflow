import { IsUUID, IsDate, IsString, IsOptional, IsDecimal, IsIn } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateInvoiceDto {
    @IsUUID()
    organizationId: string;

    @IsUUID()
    customerId: string;

    @IsUUID()
    @IsOptional()
    subscriptionId?: string;

    @Type(() => Number)
    @IsDecimal()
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