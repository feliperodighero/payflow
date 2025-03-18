import api from "./api";
import { Client } from "../types";

export const clientService = {
	async getAll(): Promise<Client[]> {
		const response = await api.get("/clients");
		return response.data;
	},

	async getById(id: string): Promise<Client> {
		const response = await api.get(`/clients/${id}`);
		return response.data;
	},

	async create(client: Omit<Client, "id" | "createdAt">): Promise<Client> {
		const response = await api.post("/clients", client);
		return response.data;
	},

	async update(id: string, client: Partial<Client>): Promise<Client> {
		const response = await api.put(`/clients/${id}`, client);
		return response.data;
	},

	async delete(id: string): Promise<void> {
		await api.delete(`/clients/${id}`);
	},
};

export default clientService;
