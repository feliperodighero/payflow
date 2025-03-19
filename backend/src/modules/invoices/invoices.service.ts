import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Invoice } from '../../database/entities/invoice.entity';

export interface InvoiceInterface {
    amount: number;
    dueDate: Date;
    status: string;
    paymentMethod: string;
    gatewayReference: string;
    organization: { [id: string]: any };
    customer: { [id: string]: any };
    subscription?: { [id: string]: any };
}

@Injectable()
export class InvoicesService {
    constructor(
        @InjectRepository(Invoice)
        private readonly invoiceRepository: Repository<Invoice>,
    ) { }

    // Criar um fatura
    async create(data: InvoiceInterface): Promise<Invoice> {
        const invoice = this.invoiceRepository.create(data);
        return this.invoiceRepository.save(invoice);
    }

    // Buscar todos os faturas
    async findAll(): Promise<Invoice[]> {
        return this.invoiceRepository.find({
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
    async findOne(id: string): Promise<Invoice> {
        const invoice = await this.invoiceRepository.findOne({
            where: { id },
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
    async update(id: string, data: Invoice): Promise<Invoice> {
        const invoice = await this.findOne(id);
        Object.assign(invoice, data);
        return this.invoiceRepository.save(invoice);
    }

    // Deletar um fatura
    async remove(id: string): Promise<void> {
        const invoice = await this.findOne(id);
        await this.invoiceRepository.remove(invoice);
    }
}
