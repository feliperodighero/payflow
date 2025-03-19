import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Invoice } from '../../database/entities/invoice.entity';
import { CreateInvoiceDto, UpdateInvoiceDto } from './invoices.dto';

@Injectable()
export class InvoicesService {
    constructor(
        @InjectRepository(Invoice)
        private readonly invoiceRepository: Repository<Invoice>,
    ) { }

    // Criar um fatura
    async create(data: CreateInvoiceDto): Promise<Invoice> {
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
    async update(id: string, data: UpdateInvoiceDto): Promise<Invoice> {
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
