import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from '@app/infra/database/entities/customer.entity';
import { CreateCustomerDto, UpdateCustomerDto } from './customer.dto';

@Injectable()
export class CustomersService {
    constructor(
        @InjectRepository(Customer)
        private readonly customerRepository: Repository<Customer>,
    ) { }

    // Criar um customer
    async create(data: CreateCustomerDto, organizationId: string): Promise<Customer> {
        const existingCustomer = await this.customerRepository.findOne({
            where: [
                { email: data.email, organization: { id: organizationId } },
                { taxId: data.taxId, organization: { id: organizationId } }
            ],
        });

        if (existingCustomer) {
            throw new BadRequestException('Customer already registered');
        }

        const newCustomer = { ...data, organization: { id: organizationId } };
        const customer = this.customerRepository.create(newCustomer);
        return this.customerRepository.save(customer);
    }

    // Buscar todos os customers por org
    async findAll(organizationId: string): Promise<Customer[]> {
        return this.customerRepository.find({
            where: { organization: { id: organizationId } },
            relations: ['organization'],
            select: {
                organization: {
                    id: true
                }
            }
        });
    }

    // Buscar um customer por id
    async findOne(id: string, organizationId?: string): Promise<Customer> {
        const customer = await this.customerRepository.findOne({
            where: { id, organization: { id: organizationId } },
            relations: ['organization'],
            select: {
                organization: {
                    id: true
                }
            }
        });
        if (!customer) {
            throw new NotFoundException(`Customer with id ${id} not found`);
        }
        return customer;
    }

    // Atualizar um customer
    async update(id: string, data: UpdateCustomerDto, organizationId: string): Promise<Customer> {
        const customer = await this.findOne(id, organizationId);
        Object.assign(customer, data);
        return this.customerRepository.save(customer);
    }

    // Deletar um customer
    async remove(id: string, organizationId?: string): Promise<void> {
        const customer = await this.findOne(id, organizationId);
        await this.customerRepository.remove(customer);
    }
}