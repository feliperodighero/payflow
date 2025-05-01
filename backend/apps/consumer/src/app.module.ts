import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { RabbitMQModule } from '@app/domain/infraestructure/rabbitmq/rabbitmq.module';
import { ListenersModule } from './listeners/listeners.module';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: '.env',
        }),

        RabbitMQModule,
        ListenersModule
    ],
    controllers: [],
    providers: [],
})
export class AppModule { }
