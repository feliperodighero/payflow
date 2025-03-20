import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { Invoice } from '../../database/entities/invoice.entity';
import { InvoicesService } from './invoices.service';
import { CreateInvoiceDto, UpdateInvoiceDto } from './invoices.dto';
import { JwtAuthGuard } from 'src/common/guards/JwtAuthGuard';
import { SupabaseAuthGuard } from 'src/common/guards/SupabaseAuthGuard';

const AuthGuard = process.env.USE_SUPABASE === 'true' ? SupabaseAuthGuard : JwtAuthGuard;

@Controller('invoices')
export class InvoicesController {
    constructor(public service: InvoicesService) { }

    @UseGuards(AuthGuard)
    @Post()
    async create(@Body() invoice: CreateInvoiceDto): Promise<Invoice> {
        return this.service.create(invoice);
    }

    @UseGuards(AuthGuard)
    @Get()
    async findAll(): Promise<Invoice[]> {
        return this.service.findAll();
    }

    @UseGuards(AuthGuard)
    @Get(':id')
    async findOne(@Param('id') id: string): Promise<Invoice> {
        return this.service.findOne(id);
    }

    @UseGuards(AuthGuard)
    @Put(':id')
    async update(@Param('id') id: string, @Body() invoice: UpdateInvoiceDto): Promise<Invoice> {
        return this.service.update(id, invoice);
    }

    @UseGuards(AuthGuard)
    @Delete(':id')
    async remove(@Param('id') id: string): Promise<void> {
        return this.service.remove(id);
    }
}
