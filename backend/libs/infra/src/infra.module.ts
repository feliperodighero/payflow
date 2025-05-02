import { Module } from "@nestjs/common";
import { RabbitMQModule } from "./rabbitmq/rabbitmq.module";
import { DatabaseModule } from "./database/database.module";
import { EmailModule } from "./emails/emails.module";

@Module({
    imports: [
        DatabaseModule,
        RabbitMQModule,
        EmailModule
    ],
    providers: [],
    exports: [
        DatabaseModule,
        RabbitMQModule,
        EmailModule
    ]
})
export class InfraModule { }