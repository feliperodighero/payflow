import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from '../../entities/customer.entity';

export interface CustomerInterface {
    name: string;
    email: string;
    document: string;
    phone?: string;
    client: { [key: string]: any };
}

@Injectable()
export class CustomersService {
    constructor(
        @InjectRepository(Customer)
        private readonly customerRepository: Repository<Customer>,
    ) { }

    // Criar um cliente
    async create(data: CustomerInterface): Promise<Customer> {
        const customer = this.customerRepository.create(data);
        return this.customerRepository.save(customer);
    }

    // Buscar todos os clientes
    async findAll(): Promise<Customer[]> {
        return this.customerRepository.find();
    }

    // Buscar um cliente por id
    async findOne(id: string): Promise<Customer> {
        const customer = await this.customerRepository.findOne({ where: { id } });
        if (!customer) {
            throw new NotFoundException(`Customer with id ${id} not found`);
        }
        return customer;
    }

    // Atualizar um cliente
    async update(id: string, data: Customer): Promise<Customer> {
        const customer = await this.findOne(id); // Verifica se o cliente existe
        Object.assign(customer, data); // Atualiza as propriedades
        return this.customerRepository.save(customer);
    }

    // Deletar um cliente
    async remove(id: string): Promise<void> {
        const customer = await this.findOne(id); // Verifica se o cliente existe
        await this.customerRepository.remove(customer);
    }
}