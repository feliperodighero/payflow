import { Module } from '@nestjs/common';
import { RabbitMQConnectionService } from './rabbitmq-connection.service';

@Module({
    imports: [],
    providers: [RabbitMQConnectionService],
    exports: [RabbitMQConnectionService],
})
export class RabbitMQModule { }
