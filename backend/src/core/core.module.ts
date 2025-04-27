import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module';
import { InfraestructureModule } from 'src/infraestructure/infraestructure.module';
import { ScheduleModule } from './schedule/schedule.module';
import { EventsModule } from './event-emmiter/events.module';

@Module({
    imports: [
        DatabaseModule,
        EventsModule,
        ScheduleModule,
        InfraestructureModule,
    ],
    providers: [],
    exports: [
        DatabaseModule,
        EventsModule,
        ScheduleModule,
        InfraestructureModule
    ]
})
export class CoreModule { }
