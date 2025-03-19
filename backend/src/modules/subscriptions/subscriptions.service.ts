import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Subscription } from '../../database/entities/subscription.entity';
import { CreateSubscriptionDto, UpdateSubscriptionDto } from './subscription.dto';

@Injectable()
export class SubscriptionsService {
    constructor(
        @InjectRepository(Subscription)
        private readonly subscriptionRepository: Repository<Subscription>,
    ) { }

    // Criar um produto
    async create(data: CreateSubscriptionDto): Promise<Subscription> {
        const subscription = this.subscriptionRepository.create(data);
        const savedSubscription = await this.subscriptionRepository.save(subscription);

        const completeSubscription = await this.subscriptionRepository.findOne({
            where: { id: savedSubscription.id },
            relations: ['organization', 'customer', 'product'],
            select: {
                id: true,
                startDate: true,
                expiresAt: true,
                status: true,
                organization: { id: true },
                customer: { id: true, name: true },
                product: { id: true, name: true },
            },
        });

        if (!completeSubscription) {
            throw new Error('Subscription not found after creation');
        }

        return completeSubscription;
    }

    // Buscar todos os produtos
    async findAll(): Promise<Subscription[]> {
        return this.subscriptionRepository.find({
            relations: ['organization', 'customer', 'product'],
            select: {
                organization: {
                    id: true
                },
                customer: {
                    id: true,
                    name: true,
                },
                product: {
                    id: true,
                    name: true,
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
                organization: {
                    id: true
                },
                customer: {
                    id: true,
                    name: true,
                },
                product: {
                    id: true,
                    name: true,
                }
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
    async update(id: string, data: UpdateSubscriptionDto): Promise<Subscription> {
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
