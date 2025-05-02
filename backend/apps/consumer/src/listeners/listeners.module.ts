import { Module } from '@nestjs/common';
import { InvoiceCreatedListener } from './invoice-created.listener';
import { NotificationsModule } from '@app/domain/modules/notifications/notifications.module';
import { CustomersModule } from '@app/domain/index';
import { InfraModule } from '@app/infra/infra.module';

@Module({
    imports: [
        NotificationsModule,
        CustomersModule,
        InfraModule
    ],
    controllers: [InvoiceCreatedListener],
    providers: []
})
export class ListenersModule { }
