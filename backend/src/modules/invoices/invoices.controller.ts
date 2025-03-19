import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { Invoice } from '../../database/entities/invoice.entity';
import { InvoicesService } from './invoices.service';

export interface InvoiceInterface {
    amount: number;
    dueDate: Date;
    status: string;
    paymentMethod: string;
    gatewayReference: string;
    organization: { [id: string]: any };
    customer: { [id: string]: any };
    subscription?: { [id: string]: any };
}

@Controller('invoices')
export class InvoicesController {
    constructor(public service: InvoicesService) { }

    // Criar um fatura
    @Post()
    async create(@Body() invoice: InvoiceInterface): Promise<Invoice> {
        return this.service.create(invoice);
    }

    // Buscar todos os faturas
    @Get()
    async findAll(): Promise<Invoice[]> {
        return this.service.findAll();
    }

    // Buscar um fatura por id
    @Get(':id')
    async findOne(@Param('id') id: string): Promise<Invoice> {
        return this.service.findOne(id);
    }

    // Atualizar um fatura
    @Put(':id')
    async update(@Param('id') id: string, @Body() invoice: Invoice): Promise<Invoice> {
        return this.service.update(id, invoice);
    }

    // Deletar um fatura
    @Delete(':id')
    async remove(@Param('id') id: string): Promise<void> {
        return this.service.remove(id);
    }
}
