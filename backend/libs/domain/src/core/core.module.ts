import { Module } from '@nestjs/common';
import { InfraestructureModule } from '@app/domain/infraestructure/infraestructure.module';
import { ScheduleModule } from './schedule/schedule.module';
import { EventsModule } from './event-emmiter/events.module';

@Module({
    imports: [
        EventsModule,
        ScheduleModule,
        InfraestructureModule,
    ],
    providers: [],
    exports: [
        EventsModule,
        ScheduleModule,
        InfraestructureModule
    ]
})
export class CoreModule { }
