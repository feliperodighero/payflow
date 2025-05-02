import { Module } from '@nestjs/common';
import { RabbitMQConnectionService } from './rabbitmq-connection.service';
import { NotificationsPublisherService } from './notifications-publisher.service';

@Module({
    imports: [],
    providers: [RabbitMQConnectionService, NotificationsPublisherService],
    exports: [RabbitMQConnectionService, NotificationsPublisherService],
})
export class RabbitMQModule { }
