import api from "./api";
import { Subscription } from "../types";

// DTO para criação de assinaturas - campos necessários para o backend
export interface CreateSubscriptionDTO {
	customer: { id: string };
	product: { id: string };
	startDate: string; // Como string ISO para facilitar serialização JSON
	expiresAt: string; // Como string ISO para facilitar serialização JSON
	paymentMethod: string;
	status: string;
}

// Interface para o formulário (mantém campos separados para facilitar UX)
export interface CreateSubscriptionFormDTO {
	customerId: string;
	productId: string;
	startDate: string;
	expiresAt: string;
	paymentMethod: string;
	status: string;
}

export const subscriptionService = {
	async getAll(): Promise<Subscription[]> {
		const response = await api.get("/subscriptions");
		return response.data;
	},

	async getById(id: string): Promise<Subscription> {
		const response = await api.get(`/subscriptions/${id}`);
		return response.data;
	},

	async getByClientId(clientId: string): Promise<Subscription[]> {
		const response = await api.get(`/clients/${clientId}/subscriptions`);
		return response.data;
	},

	async create(subscription: CreateSubscriptionDTO): Promise<Subscription> {
		console.log("🔍 Debug - Service enviando para API:", subscription);
		console.log("🔍 Debug - Tipos dos campos:", {
			customer: typeof subscription.customer,
			product: typeof subscription.product,
			startDate: typeof subscription.startDate,
			expiresAt: typeof subscription.expiresAt,
			paymentMethod: typeof subscription.paymentMethod,
			status: typeof subscription.status,
		});

		const response = await api.post("/subscriptions", subscription);
		return response.data;
	},

	async update(
		id: string,
		subscription: Partial<Subscription>
	): Promise<Subscription> {
		const response = await api.put(`/subscriptions/${id}`, subscription);
		return response.data;
	},

	async delete(id: string): Promise<void> {
		await api.delete(`/subscriptions/${id}`);
	},

	async cancel(id: string): Promise<Subscription> {
		try {
			// Buscar dados atuais da assinatura primeiro
			const response = await api.get(`/subscriptions/${id}`);
			const currentSubscription = response.data;

			console.log("🔍 Debug - Assinatura atual:", currentSubscription);

			// Preparar dados no formato esperado pelo backend (DTO completo)
			const updateData = {
				customer: currentSubscription.customer || {
					id: currentSubscription.customer?.id,
				},
				product: currentSubscription.product || {
					id: currentSubscription.product?.id,
				},
				startDate: currentSubscription.startDate || new Date().toISOString(),
				expiresAt: currentSubscription.expiresAt || new Date().toISOString(),
				paymentMethod: currentSubscription.paymentMethod || "cartao",
				status: "canceled",
			};

			console.log("🔍 Debug - Dados para cancelamento:", updateData);

			const updateResponse = await api.put(`/subscriptions/${id}`, updateData);
			return updateResponse.data;
		} catch (error) {
			console.error("❌ Erro ao cancelar assinatura:", error);
			throw error;
		}
	},

	async pause(id: string): Promise<Subscription> {
		try {
			// Buscar dados atuais da assinatura primeiro
			const response = await api.get(`/subscriptions/${id}`);
			const currentSubscription = response.data;

			// Preparar dados no formato esperado pelo backend (DTO completo)
			const updateData = {
				customer: currentSubscription.customer || {
					id: currentSubscription.customer?.id,
				},
				product: currentSubscription.product || {
					id: currentSubscription.product?.id,
				},
				startDate: currentSubscription.startDate || new Date().toISOString(),
				expiresAt: currentSubscription.expiresAt || new Date().toISOString(),
				paymentMethod: currentSubscription.paymentMethod || "cartao",
				status: "paused",
			};

			console.log("🔍 Debug - Dados para pausar:", updateData);

			const updateResponse = await api.put(`/subscriptions/${id}`, updateData);
			return updateResponse.data;
		} catch (error) {
			console.error("❌ Erro ao pausar assinatura:", error);
			throw error;
		}
	},

	async activate(id: string): Promise<Subscription> {
		try {
			// Buscar dados atuais da assinatura primeira
			const response = await api.get(`/subscriptions/${id}`);
			const currentSubscription = response.data;

			// Preparar dados no formato esperado pelo backend (DTO completo)
			const updateData = {
				customer: currentSubscription.customer || {
					id: currentSubscription.customer?.id,
				},
				product: currentSubscription.product || {
					id: currentSubscription.product?.id,
				},
				startDate: currentSubscription.startDate || new Date().toISOString(),
				expiresAt: currentSubscription.expiresAt || new Date().toISOString(),
				paymentMethod: currentSubscription.paymentMethod || "cartao",
				status: "active",
			};

			console.log("🔍 Debug - Dados para ativar:", updateData);

			const updateResponse = await api.put(`/subscriptions/${id}`, updateData);
			return updateResponse.data;
		} catch (error) {
			console.error("❌ Erro ao ativar assinatura:", error);
			throw error;
		}
	},
};

export default subscriptionService;
