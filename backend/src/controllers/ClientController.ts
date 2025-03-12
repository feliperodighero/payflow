import { Request, Response } from "express";
import { ClientService } from "../services/ClientService";

const clientService = new ClientService();

export class ClientController {
    async create(req: Request, res: Response) {
        try {
            const client = await clientService.create(req.body);
            return res.status(201).json(client);
        } catch (error) {
            return res.status(400).json({ error: (error as any).message });
        }
    }

    async list(req: Request, res: Response) {
        const clients = await clientService.list();
        return res.json(clients);
    }

    async getById(req: Request, res: Response) {
        const client = await clientService.getById(req.params.id);
        if (!client) return res.status(404).json({ error: "Cliente não encontrado" });
        return res.json(client);
    }

    async update(req: Request, res: Response) {
        try {
            const client = await clientService.update(req.params.id, req.body);
            return res.json(client);
        } catch (error) {
            return res.status(400).json({ error: (error as any).message });
        }
    }

    async delete(req: Request, res: Response) {
        try {
            await clientService.delete(req.params.id);
            return res.status(204).send();
        } catch (error) {
            return res.status(400).json({ error: (error as any).message });
        }
    }
}