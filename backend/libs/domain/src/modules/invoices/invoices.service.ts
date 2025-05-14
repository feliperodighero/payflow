import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Invoice } from '@app/infra/database/entities/invoice.entity';
import { CreateInvoiceDto, UpdateInvoiceDto } from './dtos/invoices.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InvoiceCreatedBy } from '@app/domain/shared/enums/invoice-created-by.enum';
import { InvoiceCreatedEvent, InvoiceUpdatedEvent } from '../../events/invoice.events';
import { CustomersService } from '../customers/customers.service';

@Injectable()
export class InvoicesService {
    constructor(
        @InjectRepository(Invoice)
        private readonly invoiceRepository: Repository<Invoice>,
        private readonly eventEmitter: EventEmitter2,
        private readonly customersService: CustomersService
    ) { }

    // Criar um fatura
    async create(
        data: CreateInvoiceDto,
        organizationId: string,
        createdBy: InvoiceCreatedBy = InvoiceCreatedBy.ORGANIZATION
    ): Promise<Invoice> {
        const customer = await this.customersService.findOne(data.customer.id, organizationId);
        if (!customer) {
            throw new NotFoundException(`Customer with id ${data.customer.id} not found`);
        }

        const newInvoice = this.invoiceRepository.create({
            ...data,
            createdBy,
            organization: { id: organizationId }
        });

        const savedInvoice = await this.invoiceRepository.save(newInvoice);

        const invoice = await this.invoiceRepository.findOne({
            where: { id: savedInvoice.id },
            relations: ['organization', 'customer', 'subscription'],
            select: {
                id: true,
                amount: true,
                status: true,
                paymentMethod: true,
                gatewayReference: true,
                dueDate: true,
                organization: { id: true, name: true },
                customer: { id: true, name: true },
                subscription: { id: true }
            }
        });

        if (!invoice) {
            throw new NotFoundException(`Invoice with id ${savedInvoice.id} not found`);
        }

        this.eventEmitter.emit('invoice.created', new InvoiceCreatedEvent(invoice));

        return invoice;
    }

    // Buscar todos os faturas
    async findAll(organizationId: string): Promise<Invoice[]> {
        return this.invoiceRepository.find({
            where: {
                organization: { id: organizationId }
            },
            relations: ['organization', 'customer', 'subscription'],
            select: {
                organization: {
                    id: true
                },
                customer: {
                    id: true
                },
                subscription: {
                    id: true
                }
            }
        });
    }

    // Buscar um fatura por id
    async findOne(id: string, organizationId: string): Promise<Invoice> {
        const invoice = await this.invoiceRepository.findOne({
            where: { id, organization: { id: organizationId } },
            relations: ['organization', 'customer', 'subscription'],
            select: {
                organization: {
                    id: true
                },
                customer: {
                    id: true
                },
                subscription: {
                    id: true
                }
            }
        });
        if (!invoice) {
            throw new NotFoundException(`Invoice with id ${id} not found`);
        }
        return invoice;
    }

    // Atualizar um fatura
    async update(id: string, data: UpdateInvoiceDto, organizationId: string): Promise<Invoice> {
        const invoice = await this.findOne(id, organizationId);
        Object.assign(invoice, data);

        this.eventEmitter.emit('invoice.updated', new InvoiceUpdatedEvent(invoice));

        return this.invoiceRepository.save(invoice);
    }

    // Deletar um fatura
    async remove(id: string, organizationId: string): Promise<void> {
        const invoice = await this.findOne(id, organizationId);
        await this.invoiceRepository.remove(invoice);
    }
}
