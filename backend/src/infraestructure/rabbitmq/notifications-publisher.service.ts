// src/infraestructure/rabbitmq/rabbit-mqpublisher/notifications-publisher.service.ts
import { Injectable } from '@nestjs/common';
import { RabbitMQConnectionService } from './rabbitmq-connection.service';
import { ClientProxy } from '@nestjs/microservices';

@Injectable()
export class NotificationsPublisherService {
    private client: ClientProxy;

    constructor(private readonly rabbitMQConnection: RabbitMQConnectionService) {
        this.client = this.rabbitMQConnection.getClient();
    }

    async publishInvoiceCreated(data: any) {
        this.client.emit('invoice.created', data);
    }
}
