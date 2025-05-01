import { Module } from '@nestjs/common';
import { LoggerModule } from './logger/logger.module';
import { JobsModule } from './jobs/jobs.module';
import { EmailModule } from './emails/emails.module';
import { RabbitMQModule } from './rabbitmq/rabbitmq.module';

@Module({
    imports: [
        LoggerModule,
        JobsModule,
        EmailModule,
        RabbitMQModule
    ],
    exports: [
        LoggerModule,
        JobsModule,
        EmailModule,
        RabbitMQModule
    ]
})
export class InfraestructureModule { }
