import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards, Req, Res } from '@nestjs/common';
import { Response } from 'express';
import { SubscriptionsService } from './subscriptions.service';
import { CreateSubscriptionDto, UpdateSubscriptionDto } from './subscription.dto';
import { Subscription } from '@app/infra/database/entities/subscription.entity';
import { JwtAuthGuard } from '@app/domain/modules/auth/guards/JwtAuthGuard';
import { SupabaseAuthGuard } from '@app/domain/modules/auth/guards/SupabaseAuthGuard';
import { OrganizationScopeGuard } from '@app/domain/modules/auth/guards/OrganizationScopeGuard';
import { PermissionGuard } from '@app/domain/modules/auth/guards/PermissionGuard';
import { Action, RequirePermission } from '@app/domain/shared/decorators/rolePermission.decorator';

const AuthGuard = process.env.USE_SUPABASE === 'true' ? SupabaseAuthGuard : JwtAuthGuard;

@UseGuards(AuthGuard, OrganizationScopeGuard, PermissionGuard)
@Controller('subscriptions')
export class SubscriptionsController {
    constructor(private readonly service: SubscriptionsService) { }

    @RequirePermission(Action.CREATE)
    @Post()
    async create(@Req() req, @Body() dto: CreateSubscriptionDto): Promise<Subscription> {
        return this.service.create(dto, req.user.organizationId);
    }

    @RequirePermission(Action.READ)
    @Get()
    async findAll(@Req() req): Promise<Subscription[]> {
        return this.service.findAll(req.user.organizationId);
    }

    @RequirePermission(Action.READ)
    @Get(':id')
    async findOne(@Req() req, @Param('id') id: string): Promise<Subscription> {
        return this.service.findOne(id, req.user.organizationId);
    }

    @RequirePermission(Action.UPDATE)
    @Put(':id')
    async update(@Req() req, @Param('id') id: string, @Body() dto: UpdateSubscriptionDto): Promise<Subscription> {
        return this.service.update(id, dto, req.user.organizationId);
    }

    @RequirePermission(Action.DELETE)
    @Delete(':id')
    async remove(@Req() req, @Param('id') id: string, @Res() res: Response): Promise<Response> {
        await this.service.remove(id, req.user.organizationId);
        return res.status(204).send();
    }
}
