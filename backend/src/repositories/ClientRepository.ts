import db from '../database/connection';
import { Client } from '../models/Client';

class ClientRepository {
    private table = 'clients';

    async create(client: Client): Promise<Client> {
        const [newClient] = await db(this.table).insert(client).returning('*');
        return newClient;
    }

    async findAll(): Promise<Client[]> {
        return db(this.table).select('*');
    }

    async findById(id: string): Promise<Client | null> {
        return db(this.table).where({ id }).first();
    }

    async findByDocument(document: string): Promise<Client | null> {
        return db(this.table).where({ document }).first();
    }

    async update(id: string, data: Partial<Client>): Promise<Client | null> {
        const [updatedClient] = await db(this.table).where({ id }).update(data).returning('*');
        return updatedClient;
    }

    async delete(id: string): Promise<boolean> {
        const deletedRows = await db(this.table).where({ id }).del();
        return deletedRows > 0;
    }
}

export default new ClientRepository();