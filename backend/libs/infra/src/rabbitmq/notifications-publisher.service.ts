// src/infraestructure/rabbitmq/rabbit-mqpublisher/notifications-publisher.service.ts
import { Injectable } from '@nestjs/common';
import { RabbitMQConnectionService } from './rabbitmq-connection.service';
import { ClientProxy } from '@nestjs/microservices';

@Injectable()
export class NotificationsPublisherService {
    private client: ClientProxy;

    constructor(private readonly rabbitMQConnection: RabbitMQConnectionService) {
    }

    async publishInvoiceCreated(data: any) {
        this.client = this.rabbitMQConnection.getClient();
        this.client.emit('invoice.created', data);
    }

    async publishInvoiceUpdated(data: any) {
        this.client = this.rabbitMQConnection.getClient();
        this.client.emit('invoice.updated', data);
    }

    async publishInvoicePaid(data: any) {
        this.client = this.rabbitMQConnection.getClient();
        this.client.emit('invoice.paid', data);
    }

    async publishInvoiceCanceled(data: any) {
        this.client = this.rabbitMQConnection.getClient();
        this.client.emit('invoice.paid', data);
    }
}
