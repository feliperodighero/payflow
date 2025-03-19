import api from "./api";
import { Customer } from "../types";

export const customerService = {
	async getAll(): Promise<Customer[]> {
		const response = await api.get("/customers");
		return response.data;
	},

	async getById(id: string): Promise<Customer> {
		const response = await api.get(`/customers/${id}`);
		return response.data;
	},

	async create(
		customer: Omit<Customer, "id" | "createdAt" | "updatedAt" | "organization">
	): Promise<Customer> {
		const response = await api.post("/customers", customer);
		return response.data;
	},

	async update(id: string, customer: Partial<Customer>): Promise<Customer> {
		const response = await api.put(`/customers/${id}`, customer);
		return response.data;
	},

	async delete(id: string): Promise<void> {
		await api.delete(`/customers/${id}`);
	},
};

export default customerService;
