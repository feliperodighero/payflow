import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { Client } from '../../entities/client.entity';
import { ClientsService } from './clients.service';

export interface ClientInterface {
    name: string;
    email: string;
    document: string;
    phone?: string;
    country: string;
}

@Controller('clients')
export class ClientsController {
    constructor(public service: ClientsService) { }

    // Criar um cliente
    @Post()
    async create(@Body() client: ClientInterface): Promise<Client> {
        return this.service.create(client);
    }

    // Buscar todos os clientes
    @Get()
    async findAll(): Promise<Client[]> {
        return this.service.findAll();
    }

    // Buscar um cliente por id
    @Get(':id')
    async findOne(@Param('id') id: string): Promise<Client> {
        return this.service.findOne(id);
    }

    // Atualizar um cliente
    @Put(':id')
    async update(@Param('id') id: string, @Body() client: ClientInterface): Promise<Client> {
        return this.service.update(id, client);
    }

    // Deletar um cliente
    @Delete(':id')
    async remove(@Param('id') id: string): Promise<void> {
        return this.service.remove(id);
    }
}