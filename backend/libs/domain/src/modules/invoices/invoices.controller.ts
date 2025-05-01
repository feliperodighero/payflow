import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards, Req, Res } from '@nestjs/common';
import { Response } from 'express';
import { Invoice } from '@app/infra/database/entities/invoice.entity';
import { InvoicesService } from './invoices.service';
import { CreateInvoiceDto, UpdateInvoiceDto } from './dtos/invoices.dto';
import { JwtAuthGuard } from '@app/domain/modules/auth/guards/JwtAuthGuard';
import { SupabaseAuthGuard } from '@app/domain/modules/auth/guards/SupabaseAuthGuard';
import { OrganizationScopeGuard } from '@app/domain/modules/auth/guards/OrganizationScopeGuard';
import { PermissionGuard } from '@app/domain/modules/auth/guards/PermissionGuard';
import { Action, RequirePermission } from '@app/domain/shared/decorators/rolePermission.decorator';

const AuthGuard = process.env.USE_SUPABASE === 'true' ? SupabaseAuthGuard : JwtAuthGuard;

@UseGuards(AuthGuard, OrganizationScopeGuard, PermissionGuard)
@Controller('invoices')
export class InvoicesController {
    constructor(public service: InvoicesService) { }

    @RequirePermission(Action.CREATE)
    @Post()
    async create(@Req() req, @Body() invoice: CreateInvoiceDto): Promise<Invoice> {
        return this.service.create(invoice, req.user.organizationId);
    }

    @RequirePermission(Action.READ)
    @Get()
    async findAll(@Req() req): Promise<Invoice[]> {
        return this.service.findAll(req.user.organizationId);
    }

    @RequirePermission(Action.READ)
    @Get(':id')
    async findOne(@Req() req, @Param('id') id: string): Promise<Invoice> {
        return this.service.findOne(id, req.user.organizationId);
    }

    @RequirePermission(Action.UPDATE)
    @Put(':id')
    async update(@Req() req, @Param('id') id: string, @Body() invoice: UpdateInvoiceDto): Promise<Invoice> {
        return this.service.update(id, invoice, req.user.organizationId);
    }

    @RequirePermission(Action.DELETE)
    @Delete(':id')
    async remove(@Req() req, @Param('id') id: string, @Res() res: Response): Promise<Response> {
        await this.service.remove(id, req.user.organizationId);
        return res.status(204).send();
    }
}
