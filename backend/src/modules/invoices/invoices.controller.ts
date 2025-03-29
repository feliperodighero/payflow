import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards, Req } from '@nestjs/common';
import { Invoice } from '../../database/entities/invoice.entity';
import { InvoicesService } from './invoices.service';
import { CreateInvoiceDto, UpdateInvoiceDto } from './invoices.dto';
import { JwtAuthGuard } from 'src/common/guards/JwtAuthGuard';
import { SupabaseAuthGuard } from 'src/common/guards/SupabaseAuthGuard';
import { OrganizationScopeGuard } from 'src/common/guards/OrganizationScopeGuard';
import { PermissionGuard } from 'src/common/guards/PermissionGuard';

const AuthGuard = process.env.USE_SUPABASE === 'true' ? SupabaseAuthGuard : JwtAuthGuard;

@UseGuards(AuthGuard, OrganizationScopeGuard, PermissionGuard)
@Controller('invoices')
export class InvoicesController {
    constructor(public service: InvoicesService) { }

    @Post()
    async create(@Req() req, @Body() invoice: CreateInvoiceDto): Promise<Invoice> {
        return this.service.create(invoice, req.user.organizationId);
    }

    @Get()
    async findAll(@Req() req): Promise<Invoice[]> {
        return this.service.findAll(req.user.organizationId);
    }

    @Get(':id')
    async findOne(@Req() req, @Param('id') id: string): Promise<Invoice> {
        return this.service.findOne(id, req.user.organizationId);
    }

    @Put(':id')
    async update(@Req() req, @Param('id') id: string, @Body() invoice: UpdateInvoiceDto): Promise<Invoice> {
        return this.service.update(id, invoice, req.user.organizationId);
    }

    @Delete(':id')
    async remove(@Req() req, @Param('id') id: string): Promise<void> {
        return this.service.remove(id, req.user.organizationId);
    }
}
