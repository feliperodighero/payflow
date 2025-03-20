import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { CreateSubscriptionDto, UpdateSubscriptionDto } from './subscription.dto';
import { Subscription } from '../../database/entities/subscription.entity';
import { JwtAuthGuard } from 'src/common/guards/JwtAuthGuard';
import { SupabaseAuthGuard } from 'src/common/guards/SupabaseAuthGuard';

const AuthGuard = process.env.USE_SUPABASE === 'true' ? SupabaseAuthGuard : JwtAuthGuard;

@Controller('subscriptions')
export class SubscriptionsController {
    constructor(private readonly service: SubscriptionsService) { }

    @UseGuards(AuthGuard)
    @Post()
    async create(@Body() dto: CreateSubscriptionDto): Promise<Subscription> {
        return this.service.create(dto);
    }

    @UseGuards(AuthGuard)
    @Get()
    async findAll(): Promise<Subscription[]> {
        return this.service.findAll();
    }

    @UseGuards(AuthGuard)
    @Get(':id')
    async findOne(@Param('id') id: string): Promise<Subscription> {
        return this.service.findOne(id);
    }

    @UseGuards(AuthGuard)
    @Put(':id')
    async update(@Param('id') id: string, @Body() dto: UpdateSubscriptionDto): Promise<Subscription> {
        return this.service.update(id, dto);
    }

    @UseGuards(AuthGuard)
    @Delete(':id')
    async remove(@Param('id') id: string): Promise<void> {
        return this.service.remove(id);
    }
}
