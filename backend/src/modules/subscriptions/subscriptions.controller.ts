import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards, Req } from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { CreateSubscriptionDto, UpdateSubscriptionDto } from './subscription.dto';
import { Subscription } from '../../database/entities/subscription.entity';
import { JwtAuthGuard } from 'src/common/guards/JwtAuthGuard';
import { SupabaseAuthGuard } from 'src/common/guards/SupabaseAuthGuard';
import { OrganizationScopeGuard } from 'src/common/guards/OrganizationScopeGuard';
import { PermissionGuard } from 'src/common/guards/PermissionGuard';
import { Action, RequirePermission } from 'src/common/decorators/rolePermission.decorator';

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
    async remove(@Req() req, @Param('id') id: string): Promise<void> {
        return this.service.remove(id, req.user.organizationId);
    }
}
