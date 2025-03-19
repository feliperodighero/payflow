import { Controller, Get, Put, Param, Body } from '@nestjs/common';
import { Invoice } from '../../database/entities/invoice.entity';
import { PaymentsService } from './payments.service';

@Controller('payments')
export class PaymentsController {
  constructor(public service: PaymentsService) {}

  @Get()
  findAll(): Promise<Invoice[]> {
    return this.service.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<Invoice> {
    return this.service.findOne(id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() invoice: Invoice): Promise<Invoice> {
    return this.service.updateInvoiceStatus(id, invoice.status);
  }
}
