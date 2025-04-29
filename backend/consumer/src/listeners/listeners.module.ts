import { Module } from '@nestjs/common';
import { InvoiceCreatedListener } from './invoice-created.listener';

@Module({
    controllers: [InvoiceCreatedListener],
})
export class ListenersModule { }
