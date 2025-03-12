import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export class ClientService {
    async create(data: { name: string; email: string; document: string; phone?: string; country?: string }) {
        return await prisma.client.create({ data });
    }

    async list() {
        return await prisma.client.findMany();
    }

    async getById(id: string) {
        return await prisma.client.findUnique({ where: { id } });
    }

    async update(id: string, data: Partial<{ name: string; email: string; document: string; phone?: string; country?: string }>) {
        return await prisma.client.update({ where: { id }, data });
    }

    async delete(id: string) {
        return await prisma.client.delete({ where: { id } });
    }
}