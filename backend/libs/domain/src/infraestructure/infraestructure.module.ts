import { Module } from '@nestjs/common';
import { LoggerModule } from './logger/logger.module';
import { JobsModule } from './jobs/jobs.module';
import { EmailModule } from '@app/infra/emails/emails.module';

@Module({
    imports: [
        LoggerModule,
        JobsModule,
        EmailModule
    ],
    exports: [
        LoggerModule,
        JobsModule,
        EmailModule
    ]
})
export class InfraestructureModule { }
