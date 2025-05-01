// src/infraestructure/rabbitmq/rabbitmq-connection.service.ts
import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ClientProxy, ClientProxyFactory, Transport } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class RabbitMQConnectionService implements OnModuleInit, OnModuleDestroy {
    private readonly logger = new Logger(RabbitMQConnectionService.name);
    private client: ClientProxy;

    constructor(private readonly configService: ConfigService) { }

    async onModuleInit() {
        const url = this.configService.get<string>('RABBITMQ_URL') || 'amqp://admin:admin@localhost:5672';
        const queue = this.configService.get<string>('NOTIFICATIONS_QUEUE') || 'notifications.queue';

        this.client = ClientProxyFactory.create({
            transport: Transport.RMQ,
            options: {
                urls: [url],
                queue: queue,
                queueOptions: {
                    durable: true,
                },
            },
        });

        await this.connectWithRetry();
    }

    async connectWithRetry(retries = 5, delayMs = 3000) {
        while (retries > 0) {
            try {
                await this.client.connect();
                this.logger.log('RabbitMQ connection established successfully!');
                return;
            } catch (error) {
                retries--;
                this.logger.error(`RabbitMQ connection failed. Retries left: ${retries}`, error.stack);
                await new Promise((resolve) => setTimeout(resolve, delayMs));
            }
        }

        this.logger.error('RabbitMQ connection failed after all retries.');
        throw new Error('Could not connect to RabbitMQ.');
    }

    getClient(): ClientProxy {
        return this.client;
    }

    async onModuleDestroy() {
        await this.client.close();
        this.logger.log('RabbitMQ connection closed.');
    }
}
