import { Module } from '@nestjs/common';
import { InvoicesService } from './invoices.service';
import { InvoicesController } from './invoices.controller';
import { AuthModule } from '../auth/auth.module';
import { CoreModule } from 'src/core/core.module';
import { InvoiceListener } from './invoice.listener';
import { NotificationsModule } from '../notifications/notifications.module';
import { CustomersModule } from '../customers/customers.module';

@Module({
  imports: [
    CoreModule,

    NotificationsModule,
    CustomersModule,
  ],
  providers: [InvoicesService, InvoiceListener],
  controllers: [InvoicesController],
  exports: [InvoicesService]
})
export class InvoicesModule { }
