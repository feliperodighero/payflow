import { IsUUID, IsDate, IsString, IsIn, IsObject, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateSubscriptionDto {
    @IsObject()
    organization: Record<string, any>;

    @IsObject()
    customer: Record<string, any>;

    @IsObject()
    product: Record<string, any>;

    @Type(() => Date)
    @IsDate()
    startDate: Date;

    @Type(() => Date)
    @IsDate()
    expiresAt: Date;

    @IsIn(['cartao', 'boleto', 'pix'])
    paymentMethod: string;

    @IsOptional()
    @IsIn(['active', 'canceled', 'overdue'])
    status: string = 'active';
}

export class UpdateSubscriptionDto extends CreateSubscriptionDto { }