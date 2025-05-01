import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Subscription } from '@app/infra/database/entities/subscription.entity';
import { CreateSubscriptionDto, UpdateSubscriptionDto } from './subscription.dto';
import { Customer } from '@app/infra/database/entities/customer.entity';
import { Product } from '@app/infra/database/entities/product.entity';

@Injectable()
export class SubscriptionsService {
    constructor(
        @InjectRepository(Subscription)
        private readonly subscriptionRepository: Repository<Subscription>,
        @InjectRepository(Customer)
        private readonly customerRepository: Repository<Customer>,
        @InjectRepository(Product)
        private readonly productRepository: Repository<Product>,
    ) { }

    // Criar um assinatura
    async create(data: CreateSubscriptionDto, organizationId: string): Promise<Subscription> {
        const customer = await this.customerRepository.findOne({
            where: { id: data.customer.id, organization: { id: organizationId } }
        });

        if (!customer) {
            throw new NotFoundException('Customer not found');
        }

        const product = await this.productRepository.findOne({
            where: { id: data.product.id, organization: { id: organizationId } }
        });

        if (!product) {
            throw new NotFoundException('Product not found');
        }

        const newSubscription = this.subscriptionRepository.create({
            ...data,
            organization: { id: organizationId }
        });

        const savedSubscription = await this.subscriptionRepository.save(newSubscription);

        const subscription = await this.subscriptionRepository.findOne({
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

        if (!subscription) {
            throw new NotFoundException(`Subscription with id ${savedSubscription.id} not found`);
        }

        return subscription;
    }

    // Buscar todos os assinaturas
    async findAll(organizationId: string): Promise<Subscription[]> {
        return this.subscriptionRepository.find({
            where: { organization: { id: organizationId } },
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

    // Buscar um assinatura por id
    async findOne(id: string, organizationId: string): Promise<Subscription> {
        const subscription = await this.subscriptionRepository.findOne({
            where: { id, organization: { id: organizationId } },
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

    async findExpiringSubscriptions(targetDate: Date, organizationId?: string): Promise<Subscription[]> {
        return this.subscriptionRepository.find({
            where: {
                organization: { id: organizationId },
                expiresAt: targetDate,
            },
            relations: ['organization', 'customer', 'product'],
            select: {
                organization: { id: true }, customer: { id: true }, product: { id: true }
            }
        });
    }

    // Atualizar um assinatura
    async update(id: string, data: UpdateSubscriptionDto, organizationId: string): Promise<Subscription> {
        const subscription = await this.findOne(id, organizationId);
        Object.assign(subscription, data);
        return this.subscriptionRepository.save(subscription);
    }

    // Deletar um assinatura
    async remove(id: string, organizationId: string): Promise<void> {
        const subscription = await this.findOne(id, organizationId);
        await this.subscriptionRepository.remove(subscription);
    }
}
