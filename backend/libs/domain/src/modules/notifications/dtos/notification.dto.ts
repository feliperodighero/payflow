import { IsUUID, IsDate, IsString, IsOptional, IsNumber, IsPositive, IsIn, IsObject, IsNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateNotificationDto {
    @IsObject()
    @IsNotEmpty()
    organization: Record<string, any>;

    @IsObject()
    @IsNotEmpty()
    customer: Record<string, any>;

    @IsObject()
    subscription: Record<string, any> | undefined;

    @IsString()
    @IsNotEmpty()
    message: string;

    @IsString()
    @IsNotEmpty()
    type: string;

    @IsDate()
    @IsNotEmpty()
    scheduleAt: Date;

    @IsString()
    @IsNotEmpty()
    status: string;

    @IsString()
    @IsNotEmpty()
    channel: string;
}

export class UpdateNotificationDto extends CreateNotificationDto {
    @IsString()
    @IsOptional()
    error?: string;

    @IsNumber()
    @IsOptional()
    retryCount?: number;

    @IsDate()
    @IsOptional()
    sentAt?: Date;
}