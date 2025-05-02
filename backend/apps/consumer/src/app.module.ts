import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ListenersModule } from './listeners/listeners.module';
import { InfraModule } from '@app/infra/infra.module';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: '.env',
        }),

        InfraModule,
        ListenersModule
    ],
    controllers: [],
    providers: [],
})
export class AppModule { }
