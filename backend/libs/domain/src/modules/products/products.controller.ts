import { Controller, Get, Post, Put, Delete, Param, Body, Res, UseGuards, Req } from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto, UpdateProductDto } from './products.dto';
import { Product } from '@app/infra/database/entities/product.entity';
import { Response } from 'express';
import { JwtAuthGuard } from '@app/domain/modules/auth/guards/JwtAuthGuard';
import { SupabaseAuthGuard } from '@app/domain/modules/auth/guards/SupabaseAuthGuard';
import { OrganizationScopeGuard } from '@app/domain/modules/auth/guards/OrganizationScopeGuard';
import { PermissionGuard } from '@app/domain/modules/auth/guards/PermissionGuard';
import { Action, RequirePermission } from '@app/domain/shared/decorators/rolePermission.decorator';

const AuthGuard = process.env.USE_SUPABASE === 'true' ? SupabaseAuthGuard : JwtAuthGuard;

@UseGuards(AuthGuard, OrganizationScopeGuard, PermissionGuard)
@Controller('products')
export class ProductsController {
    constructor(private readonly service: ProductsService) { }

    @RequirePermission(Action.CREATE)
    @Post()
    async create(@Req() req, @Body() dto: CreateProductDto): Promise<Product> {
        return this.service.create(dto, req.user.organizationId);
    }

    @RequirePermission(Action.READ)
    @Get()
    async findAll(@Req() req): Promise<Product[]> {
        return this.service.findAll(req.user.organizationId);
    }

    @RequirePermission(Action.READ)
    @Get(':id')
    async findOne(@Req() req, @Param('id') id: string): Promise<Product> {
        return this.service.findOne(id, req.user.organizationId);
    }

    @RequirePermission(Action.UPDATE)
    @Put(':id')
    async update(@Req() req, @Param('id') id: string, @Body() dto: UpdateProductDto): Promise<Product> {
        return this.service.update(id, dto, req.user.organizationId);
    }

    @RequirePermission(Action.DELETE)
    @Delete(':id')
    async remove(@Req() req, @Param('id') id: string, @Res() res: Response): Promise<Response> {
        await this.service.remove(id, req.user.organizationId);
        return res.status(204).send();
    }
}