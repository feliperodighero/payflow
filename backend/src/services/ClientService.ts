import { Client } from '../models/Client';
import ClientRepository from '../repositories/ClientRepository';

class ClientService {
    async create(client: Client): Promise<Client> {
        return ClientRepository.create(client);
    }

    async getAll(): Promise<Client[]> {
        return ClientRepository.findAll();
    }

    async getById(id: string): Promise<Client | null> {
        return ClientRepository.findById(id);
    }

    async getByDocument(document: string): Promise<Client | null> {
        return ClientRepository.findByDocument(document);
    }

    async update(id: string, data: Partial<Client>): Promise<Client | null> {
        return ClientRepository.update(id, data);
    }

    async delete(id: string): Promise<boolean> {
        return ClientRepository.delete(id);
    }
}

export default new ClientService();