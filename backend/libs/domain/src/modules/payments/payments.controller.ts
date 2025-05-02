import { Controller, Get, Put, Param, Body, UseGuards } from '@nestjs/common';
import { Invoice } from '@app/infra/database/entities/invoice.entity';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '@app/domain/modules/auth/guards/JwtAuthGuard';
import { SupabaseAuthGuard } from '@app/domain/modules/auth/guards/SupabaseAuthGuard';

const AuthGuard = process.env.USE_SUPABASE === 'true' ? SupabaseAuthGuard : JwtAuthGuard;

@Controller('payments')
export class PaymentsController {
  constructor(public service: PaymentsService) { }

  @UseGuards(AuthGuard)
  @Get()
  findAll(): Promise<Invoice[]> {
    return this.service.findAll();
  }

  @UseGuards(AuthGuard)
  @Get(':id')
  findOne(@Param('id') id: string): Promise<Invoice> {
    return this.service.findOne(id);
  }

  @UseGuards(AuthGuard)
  @Put(':id')
  update(@Param('id') id: string, @Body() invoice: Invoice): Promise<Invoice> {
    return this.service.updateInvoiceStatus(id, invoice.status);
  }
}
