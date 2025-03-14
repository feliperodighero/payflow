import { Request, Response } from 'express';
import ClientService from '../services/ClientService';
import { z } from 'zod';

const clientSchema = z.object({
    name: z.string().min(3),
    email: z.string().email(),
    phone: z.string().optional(),
    document: z.string().min(11).max(14),
    country: z.string().length(2),
});

class ClientController {
    async create(req: Request, res: Response) {
        try {
            const validatedData = clientSchema.parse(req.body);

            const existentClient = await ClientService.getByDocument(validatedData.document);
            if (existentClient) return res.status(400).json({ error: 'Client already exists' });

            const client = await ClientService.create(validatedData);
            return res.status(201).json(client);
        } catch (error) {
            if (error instanceof z.ZodError) {
                return res.status(400).json({ error: error.errors });
            }
            return res.status(500).json({ error: 'Internal Server Error' });
        }
    }

    async getAll(req: Request, res: Response) {
        const clients = await ClientService.getAll();
        return res.json(clients);
    }

    async getById(req: Request, res: Response) {
        const { id } = req.params;
        const client = await ClientService.getById(id);
        if (!client) return res.status(404).json({ error: 'Client not found' });
        return res.json(client);
    }

    async update(req: Request, res: Response) {
        const { id } = req.params;
        try {
            const validatedData = clientSchema.partial().parse(req.body);

            if (validatedData['document']) {
                const existentClient = await ClientService.getByDocument(validatedData.document);
                if (existentClient) return res.status(400).json({ error: 'Document already registered' });
            }

            const updatedClient = await ClientService.update(id, validatedData);
            if (!updatedClient) return res.status(404).json({ error: 'Client not found' });
            return res.json(updatedClient);
        } catch (error) {
            if (error instanceof z.ZodError) {
                return res.status(400).json({ error: error.errors });
            }
            return res.status(500).json({ error: 'Internal Server Error' });
        }
    }

    async delete(req: Request, res: Response) {
        const { id } = req.params;
        const deletedClient = await ClientService.getById(id);
        if (!deletedClient) return res.status(404).json({ error: 'Client not found' });

        await ClientService.delete(id);
        return res.status(204).send();
    }
}

export default new ClientController();