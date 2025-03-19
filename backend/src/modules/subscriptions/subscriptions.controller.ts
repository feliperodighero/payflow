import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { Subscription } from '../../database/entities/subscription.entity';
import { SubscriptionsService } from './subscriptions.service';

export interface SubscriptionInterface {
    startDate: Date;
    expiresAt: Date;
    status: string;
    organization: { [id: string]: any };
    customer: { [id: string]: any };
    product: { [id: string]: any };
}

@Controller('subscriptions')
export class SubscriptionsController {
    constructor(public service: SubscriptionsService) { }

    // Criar um assinatura
    @Post()
    async create(@Body() subscription: SubscriptionInterface): Promise<Subscription> {
        return this.service.create(subscription);
    }

    // Buscar todos os assinaturas
    @Get()
    async findAll(): Promise<Subscription[]> {
        return this.service.findAll();
    }

    // Buscar um assinatura por id
    @Get(':id')
    async findOne(@Param('id') id: string): Promise<Subscription> {
        return this.service.findOne(id);
    }

    // Atualizar um assinatura
    @Put(':id')
    async update(@Param('id') id: string, @Body() subscription: Subscription): Promise<Subscription> {
        return this.service.update(id, subscription);
    }

    // Deletar um assinatura
    @Delete(':id')
    async remove(@Param('id') id: string): Promise<void> {
        return this.service.remove(id);
    }
}
