import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Invoice } from '../../core/database/entities/invoice.entity';
import { CreateInvoiceDto, UpdateInvoiceDto } from './invoices.dto';

@Injectable()
export class InvoicesService {
    constructor(
        @InjectRepository(Invoice)
        private readonly invoiceRepository: Repository<Invoice>,
    ) { }

    // Criar um fatura
    async create(data: CreateInvoiceDto, organizationId: string): Promise<Invoice> {
        console.log(data);
        console.log(organizationId);

        const newInvoice = this.invoiceRepository.create({
            ...data, organization: { id: organizationId }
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
        return this.invoiceRepository.save(invoice);
    }

    // Deletar um fatura
    async remove(id: string, organizationId: string): Promise<void> {
        const invoice = await this.findOne(id, organizationId);
        await this.invoiceRepository.remove(invoice);
    }
}
