import { IsUUID, IsDate, IsString, IsIn } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateSubscriptionDto {
    @IsUUID()
    organizationId: string;

    @IsUUID()
    customerId: string;

    @IsUUID()
    productId: string;

    @Type(() => Date)
    @IsDate()
    startDate: Date;

    @Type(() => Date)
    @IsDate()
    expiresAt: Date;

    @IsIn(['cartao', 'boleto', 'pix'])
    paymentMethod: string;

    @IsIn(['active', 'canceled', 'overdue'])
    status: string;
}

export class UpdateSubscriptionDto extends CreateSubscriptionDto { }