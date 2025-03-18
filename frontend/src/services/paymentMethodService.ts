import api from "./api";
import { PaymentMethod } from "../types";

export const paymentMethodService = {
	async getAll(): Promise<PaymentMethod[]> {
		const response = await api.get("/payment-methods");
		return response.data;
	},

	async getById(id: string): Promise<PaymentMethod> {
		const response = await api.get(`/payment-methods/${id}`);
		return response.data;
	},

	async getByClientId(clientId: string): Promise<PaymentMethod[]> {
		const response = await api.get(`/clients/${clientId}/payment-methods`);
		return response.data;
	},

	async create(
		paymentMethod: Omit<PaymentMethod, "id" | "createdAt">
	): Promise<PaymentMethod> {
		const response = await api.post("/payment-methods", paymentMethod);
		return response.data;
	},

	async update(
		id: string,
		paymentMethod: Partial<PaymentMethod>
	): Promise<PaymentMethod> {
		const response = await api.put(`/payment-methods/${id}`, paymentMethod);
		return response.data;
	},

	async delete(id: string): Promise<void> {
		await api.delete(`/payment-methods/${id}`);
	},

	async setAsDefault(id: string, clientId: string): Promise<PaymentMethod> {
		// Primeiro, remove default de todos os métodos do cliente
		const clientMethods = await this.getByClientId(clientId);
		for (const method of clientMethods) {
			if (method.isDefault && method.id !== id) {
				await this.update(method.id, { isDefault: false });
			}
		}

		// Define o método selecionado como padrão
		const response = await api.put(`/payment-methods/${id}/default`, {
			isDefault: true,
		});
		return response.data;
	},
};

export default paymentMethodService;
