import { Controller, Get, Post, Put, Delete, Param, Body, Res, HttpStatus, UseGuards, Req } from '@nestjs/common';
import { Response } from 'express';
import { CustomersService } from './customers.service';
import { CreateCustomerDto, UpdateCustomerDto } from './customer.dto';
import { Customer } from '@app/infra/database/entities/customer.entity';
import { JwtAuthGuard } from '@app/domain/modules/auth/guards/JwtAuthGuard';
import { SupabaseAuthGuard } from '@app/domain/modules/auth/guards/SupabaseAuthGuard';
import { Action, RequirePermission } from '@app/domain/shared/decorators/rolePermission.decorator';
import { OrganizationScopeGuard } from '@app/domain/modules/auth/guards/OrganizationScopeGuard';
import { PermissionGuard } from '@app/domain/modules/auth/guards/PermissionGuard';

const AuthGuard = process.env.USE_SUPABASE === 'true' ? SupabaseAuthGuard : JwtAuthGuard;

@Controller('customers')
@UseGuards(AuthGuard, OrganizationScopeGuard, PermissionGuard)
export class CustomersController {
    constructor(private readonly service: CustomersService) { }

    @RequirePermission(Action.CREATE)
    @Post()
    async create(@Req() req, @Body() dto: CreateCustomerDto): Promise<Customer> {
        return this.service.create(dto, req.user.organizationId);
    }

    @RequirePermission(Action.READ)
    @Get()
    async findAll(@Req() req): Promise<Customer[]> {
        return this.service.findAll(req.user.organizationId);
    }

    @RequirePermission(Action.READ)
    @Get(':id')
    async findOne(@Param('id') id: string): Promise<Customer> {
        return this.service.findOne(id);
    }

    @RequirePermission(Action.UPDATE)
    @Put(':id')
    async update(@Req() req, @Param('id') id: string, @Body() dto: UpdateCustomerDto): Promise<Customer> {
        return this.service.update(id, dto, req.user.organizationId);
    }

    @RequirePermission(Action.DELETE)
    @Delete(':id')
    async remove(@Req() req, @Param('id') id: string, @Res() res: Response): Promise<Response> {
        await this.service.remove(id, req.user.organizationId);
        return res.status(204).send();
    }
}
