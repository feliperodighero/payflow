import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards, Req } from '@nestjs/common';
import { Notification } from '@app/infra/database/entities/notification.entity';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '@app/domain/modules/auth/guards/JwtAuthGuard';
import { SupabaseAuthGuard } from '@app/domain/modules/auth/guards/SupabaseAuthGuard';
import { CreateNotificationDto } from './dtos/notification.dto';
const AuthGuard = process.env.USE_SUPABASE === 'true' ? SupabaseAuthGuard : JwtAuthGuard;

export interface NotificationInterface {
    message: string;
    type: string;
    scheduleAt: Date;
    sentAt?: Date;
    subscription: { [id: string]: any };
    customer: { [id: string]: any };
    organization: { [id: string]: any };
}

@Controller('notifications')
export class NotificationsController {
    constructor(public service: NotificationsService) { }

    @UseGuards(AuthGuard)
    @Post()
    async create(@Body() notification: CreateNotificationDto): Promise<Notification> {
        return this.service.create(notification);
    }

    @UseGuards(AuthGuard)
    @Get()
    async findAll(): Promise<Notification[]> {
        return this.service.findAll();
    }

    @UseGuards(AuthGuard)
    @Get(':id')
    async findOne(@Param('id') id: string): Promise<Notification> {
        return this.service.findOne(id);
    }

    @UseGuards(AuthGuard)
    @Put(':id')
    async update(@Param('id') id: string, @Body() notification: Notification): Promise<Notification> {
        return this.service.update(id, notification);
    }

    @UseGuards(AuthGuard)
    @Delete(':id')
    async remove(@Param('id') id: string): Promise<void> {
        return this.service.remove(id);
    }
}