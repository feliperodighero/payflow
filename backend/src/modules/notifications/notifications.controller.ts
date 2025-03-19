import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { Notification } from '../../database/entities/notification.entity';
import { NotificationsService } from './notifications.service';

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

    // Criar um notificatione
    @Post()
    async create(@Body() notification: NotificationInterface): Promise<Notification> {
        return this.service.create(notification);
    }

    // Buscar todos os notificationes
    @Get()
    async findAll(): Promise<Notification[]> {
        return this.service.findAll();
    }

    // Buscar um notificatione por id
    @Get(':id')
    async findOne(@Param('id') id: string): Promise<Notification> {
        return this.service.findOne(id);
    }

    // Atualizar um notificatione
    @Put(':id')
    async update(@Param('id') id: string, @Body() notification: Notification): Promise<Notification> {
        return this.service.update(id, notification);
    }

    // Deletar um notificatione
    @Delete(':id')
    async remove(@Param('id') id: string): Promise<void> {
        return this.service.remove(id);
    }
}