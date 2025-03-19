import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Subscription } from '../../database/entities/subscription.entity';

export interface SubscriptionInterface {
    startDate: Date;
    expiresAt: Date;
    status: string;
    organization: { [id: string]: any };
    customer: { [id: string]: any };
    product: { [id: string]: any };
}

@Injectable()
export class SubscriptionsService {
    constructor(
        @InjectRepository(Subscription)
        private readonly subscriptionRepository: Repository<Subscription>,
    ) { }

    // Criar um produto
    async create(data: SubscriptionInterface): Promise<Subscription> {
        const subscription = this.subscriptionRepository.create(data);
        return this.subscriptionRepository.save(subscription);
    }

    // Buscar todos os produtos
    async findAll(): Promise<Subscription[]> {
        return this.subscriptionRepository.find({
            relations: ['organization'],
            select: {
                organization: {
                    id: true
                }
            }
        });
    }

    // Buscar um produto por id
    async findOne(id: string): Promise<Subscription> {
        const subscription = await this.subscriptionRepository.findOne({
            where: { id },
            relations: ['organization', 'customer', 'product'],
            select: {
                organization: { id: true }, customer: { id: true }, product: { id: true }
            }
        });
        if (!subscription) {
            throw new NotFoundException(`Subscription with id ${id} not found`);
        }
        return subscription;
    }

    async findExpiringSubscriptions(targetDate: Date): Promise<Subscription[]> {
        return this.subscriptionRepository.find({
            where: {
                expiresAt: targetDate,
            },
            relations: ['organization', 'customer', 'product'],
            select: {
                organization: { id: true }, customer: { id: true }, product: { id: true }
            }
        });
    }

    // Atualizar um produto
    async update(id: string, data: Subscription): Promise<Subscription> {
        const subscription = await this.findOne(id);
        Object.assign(subscription, data);
        return this.subscriptionRepository.save(subscription);
    }

    // Deletar um produto
    async remove(id: string): Promise<void> {
        const subscription = await this.findOne(id);
        await this.subscriptionRepository.remove(subscription);
    }
}
