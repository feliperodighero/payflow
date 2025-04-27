import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Invoice } from '../../core/database/entities/invoice.entity';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Invoice)
    private readonly invoiceRepository: Repository<Invoice>,
  ) { }

  async findAll(): Promise<Invoice[]> {
    return this.invoiceRepository.find({
      where: { status: 'paid' },
      relations: ['organization', 'customer', 'subscription'],
      select: {
        organization: {
          id: true,
        },
        customer: {
          id: true,
        },
        subscription: {
          id: true,
        },
      },
    });
  }

  async findOne(id: string): Promise<Invoice> {
    const invoice = await this.invoiceRepository.findOne({
      where: { id, status: 'paid' },
      relations: ['organization', 'customer', 'subscription'],
      select: {
        organization: {
          id: true,
        },
        customer: {
          id: true,
        },
        subscription: {
          id: true,
        },
      },
    });
    if (!invoice) {
      throw new NotFoundException(`Invoice with id ${id} not found`);
    }
    return invoice;
  }

  async updateInvoiceStatus(
    invoiceId: string,
    status: string,
  ): Promise<Invoice> {
    const invoice = await this.invoiceRepository.findOne({
      where: { id: invoiceId },
    });

    if (!invoice) {
      throw new NotFoundException(`Invoice with id ${invoiceId} not found`);
    }

    invoice.status = status;
    return this.invoiceRepository.save(invoice);
  }
}
