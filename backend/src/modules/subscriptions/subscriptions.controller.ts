import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { CreateSubscriptionDto, UpdateSubscriptionDto } from './subscription.dto';
import { Subscription } from '../../database/entities/subscription.entity';

@Controller('subscriptions')
export class SubscriptionsController {
    constructor(private readonly service: SubscriptionsService) { }

    @Post()
    async create(@Body() dto: CreateSubscriptionDto): Promise<Subscription> {
        return this.service.create(dto);
    }

    @Get()
    async findAll(): Promise<Subscription[]> {
        return this.service.findAll();
    }

    @Get(':id')
    async findOne(@Param('id') id: string): Promise<Subscription> {
        return this.service.findOne(id);
    }

    @Put(':id')
    async update(@Param('id') id: string, @Body() dto: UpdateSubscriptionDto): Promise<Subscription> {
        return this.service.update(id, dto);
    }

    @Delete(':id')
    async remove(@Param('id') id: string): Promise<void> {
        return this.service.remove(id);
    }
}
