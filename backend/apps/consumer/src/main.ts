import 'reflect-metadata'; // ESSENCIAL para TypeORM e outros decorators
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
    const app = await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
        transport: Transport.RMQ,
        options: {
            urls: [process.env.RABBITMQ_URL || 'amqp://admin:admin@rabbitmq:5672'],
            queue: process.env.RABBITMQ_QUEUE || 'notifications.queue',
            queueOptions: {
                durable: true,
            },
        },
    });

    await app.listen();
}
bootstrap();
