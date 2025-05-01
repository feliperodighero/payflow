import { Module } from '@nestjs/common';
import { InvoiceCreatedListener } from './invoice-created.listener';
import { NotificationsModule } from '@app/domain/modules/notifications/notifications.module';

@Module({
    imports: [
        NotificationsModule
    ],
    controllers: [InvoiceCreatedListener],
    providers: []
})
export class ListenersModule { }
