import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from '@app/infra/database/entities/notification.entity';
import { CreateNotificationDto } from './dtos/notification.dto';

export interface NotificationInterface {
    message: string;
    type: string;
    scheduleAt: Date;
    sentAt?: Date;
    subscription: { [id: string]: any };
    customer: { [id: string]: any };
    organization: { [id: string]: any };
}

@Injectable()
export class NotificationsService {
    constructor(
        @InjectRepository(Notification)
        private readonly notificationRepository: Repository<Notification>,
    ) { }

    async scheduleNotification(data: NotificationInterface): Promise<void> {
        const notification = this.notificationRepository.create({
            message: data.message,
            type: data.type,
            scheduleAt: data.scheduleAt,
            organization: data.organization,
            customer: data.customer,
            subscription: data.subscription,
        });

        await this.notificationRepository.save(notification);
    }

    // Criar um notificacao
    async create(data: CreateNotificationDto): Promise<Notification> {
        const notification = this.notificationRepository.create(data);
        return this.notificationRepository.save(notification);
    }

    // Buscar todos os notificacaos
    async findAll(): Promise<Notification[]> {
        return this.notificationRepository.find({
            relations: ['organization', 'customer', 'subscription'],
            select: {
                organization: { id: true }, customer: { id: true }, subscription: { id: true }
            }
        });
    }

    // Buscar um notificacao por id
    async findOne(id: string): Promise<Notification> {
        const notification = await this.notificationRepository.findOne({
            where: { id },
            relations: ['organization', 'customer', 'subscription'],
            select: {
                organization: { id: true }, customer: { id: true }, subscription: { id: true }
            }
        });
        if (!notification) {
            throw new NotFoundException(`Notification with id ${id} not found`);
        }
        return notification;
    }

    // Atualizar um notificacao
    async update(id: string, data: Notification): Promise<Notification> {
        const notification = await this.findOne(id);
        Object.assign(notification, data);
        return this.notificationRepository.save(notification);
    }

    // Deletar um notificacao
    async remove(id: string): Promise<void> {
        const notification = await this.findOne(id);
        await this.notificationRepository.remove(notification);
    }
}
