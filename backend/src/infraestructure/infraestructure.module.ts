import { Module } from '@nestjs/common';
import { LoggerModule } from './logger/logger.module';
import { JobsModule } from './jobs/jobs.module';
import { EmailModule } from './emails/emails.module';
import { RabbitMqpublisherModule } from './rabbitmq/rabbit-mqpublisher/rabbit-mqpublisher.module';

@Module({
    imports: [
        LoggerModule,
        JobsModule,
        EmailModule,
        RabbitMqpublisherModule
    ],
    exports: [
        LoggerModule,
        JobsModule,
        EmailModule,
        RabbitMqpublisherModule
    ]
})
export class InfraestructureModule { }
