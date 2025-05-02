import { Module } from "@nestjs/common";
import { RabbitMQModule } from "./rabbitmq/rabbitmq.module";
import { DatabaseModule } from "./database/database.module";

@Module({
    imports: [
        DatabaseModule,
        RabbitMQModule
    ],
    providers: [],
    exports: [
        DatabaseModule,
        RabbitMQModule
    ]
})
export class InfraModule { }