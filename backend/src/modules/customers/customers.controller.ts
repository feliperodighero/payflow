import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { Customer } from '../../entities/customer.entity';
import { CustomersService } from './customers.service';

export interface CustomerInterface {
    name: string;
    email: string;
    document: string;
    phone?: string;
    client: { [key: string]: any };
}

@Controller('customers')
export class CustomersController {
    constructor(public service: CustomersService) { }

    // Criar um cliente
    @Post()
    async create(@Body() customer: CustomerInterface): Promise<Customer> {
        return this.service.create(customer);
    }

    // Buscar todos os clientes
    @Get()
    async findAll(): Promise<Customer[]> {
        return this.service.findAll();
    }

    // Buscar um cliente por id
    @Get(':id')
    async findOne(@Param('id') id: string): Promise<Customer> {
        return this.service.findOne(id);
    }

    // Atualizar um cliente
    @Put(':id')
    async update(@Param('id') id: string, @Body() customer: Customer): Promise<Customer> {
        return this.service.update(id, customer);
    }

    // Deletar um cliente
    @Delete(':id')
    async remove(@Param('id') id: string): Promise<void> {
        return this.service.remove(id);
    }
}