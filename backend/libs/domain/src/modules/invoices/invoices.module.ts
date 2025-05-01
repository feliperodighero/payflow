import { Module } from '@nestjs/common';
import { InvoicesService } from './invoices.service';
import { InvoicesController } from './invoices.controller';
import { CoreModule } from '@app/domain/core/core.module';
import { InvoiceListener } from './invoice.listener';
import { NotificationsModule } from '../notifications/notifications.module';
import { CustomersModule } from '../customers/customers.module';
import { DatabaseModule } from '@app/infra/database/database.module';

@Module({
  imports: [
    CoreModule,
    DatabaseModule,

    NotificationsModule,
    CustomersModule,
  ],
  providers: [InvoicesService, InvoiceListener],
  controllers: [InvoicesController],
  exports: [InvoicesService]
})
export class InvoicesModule { }
