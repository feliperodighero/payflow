import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from '../../database/entities/customer.entity';

export interface CustomerInterface {
    name: string;
    email: string;
    document: string;
    phone?: string;
    organization: { [id: string]: any };
}

@Injectable()
export class CustomersService {
    constructor(
        @InjectRepository(Customer)
        private readonly customerRepository: Repository<Customer>,
    ) { }

    // Criar um organizatione
    async create(data: CustomerInterface): Promise<Customer> {
        const customer = this.customerRepository.create(data);
        return this.customerRepository.save(customer);
    }

    // Buscar todos os organizationes
    async findAll(): Promise<Customer[]> {
        return this.customerRepository.find({
            relations: ['organization'],
            select: {
                organization: {
                    id: true
                }
            }
        });
    }

    // Buscar um organizatione por id
    async findOne(id: string): Promise<Customer> {
        const customer = await this.customerRepository.findOne({
            where: { id },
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

    // Atualizar um organizatione
    async update(id: string, data: Customer): Promise<Customer> {
        const customer = await this.findOne(id);
        Object.assign(customer, data);
        return this.customerRepository.save(customer);
    }

    // Deletar um organizatione
    async remove(id: string): Promise<void> {
        const customer = await this.findOne(id);
        await this.customerRepository.remove(customer);
    }
}