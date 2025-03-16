import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Client } from '../../entities/client.entity';

export interface ClientInterface {
    name: string;
    email: string;
    document: string;
    phone?: string;
    country: string;
}

@Injectable()
export class ClientsService {
    constructor(
        @InjectRepository(Client)
        private readonly clientRepository: Repository<Client>,
    ) { }

    // Criar um cliente
    async create(data: ClientInterface): Promise<Client> {
        const client = this.clientRepository.create(data);
        client.status = 'active';

        return this.clientRepository.save(client);
    }

    // Buscar todos os clientes
    async findAll(): Promise<Client[]> {
        return this.clientRepository.find();
    }

    // Buscar um cliente por id
    async findOne(id: string): Promise<Client> {
        const client = await this.clientRepository.findOne({ where: { id } });
        if (!client) {
            throw new NotFoundException(`Client with id ${id} not found`);
        }
        return client;
    }

    // Atualizar um cliente
    async update(id: string, data: ClientInterface): Promise<Client> {
        const client = await this.findOne(id); // Verifica se o cliente existe
        Object.assign(client, data); // Atualiza as propriedades
        return this.clientRepository.save(client);
    }

    // Deletar um cliente
    async remove(id: string): Promise<void> {
        const client = await this.findOne(id); // Verifica se o cliente existe
        await this.clientRepository.remove(client);
    }
}