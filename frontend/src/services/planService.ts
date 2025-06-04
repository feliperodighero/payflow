import api from "./api";
import { Product } from "../types/";

type BillingCycle = "monthly" | "yearly" | "one-time";

// DTO para criação de planos - apenas os campos necessários para o backend
export interface CreatePlanDTO {
	name: string;
	description: string;
	price: number;
	currency: string;
	paymentMethod: string;
	billingCycle: string;
	gateway: string;
}

export interface PlanFilterParams {
	name?: string;
	isActive?: boolean;
	billingCycle?: BillingCycle;
}

export const plansService = {
	async getAll(filters?: PlanFilterParams): Promise<Product[]> {
		const params = new URLSearchParams();

		if (filters) {
			Object.entries(filters).forEach(([key, value]) => {
				if (value !== undefined && value !== null) {
					params.append(key, value.toString());
				}
			});
		}
		const query = params.toString() ? `?${params.toString()}` : "";
		const response = await api.get(`/products${query}`);
		return response.data;
	},

	async getById(id: string): Promise<Product> {
		const response = await api.get<Product>(`/products/${id}`);

		if (!response.data) {
			throw new Error("Produto não encontrado");
		}

		return response.data;
	},

	async create(product: CreatePlanDTO): Promise<Product> {
		const response = await api.post("/products", product);
		return response.data;
	},

	async update(id: string, product: Partial<Product>): Promise<Product> {
		const response = await api.put(`/products/${id}`, product);
		return response.data;
	},

	async delete(id: string): Promise<void> {
		await api.delete(`/products/${id}`);
	},

	// Métodos específicos não disponíveis no backend de produtos
	// Removendo activate e deactivate pois não existem esses endpoints
};
