import api from "./api";
import { Subscription } from "../types";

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

	async create(
		subscription: Omit<Subscription, "id" | "createdAt">
	): Promise<Subscription> {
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
		const response = await api.put(`/subscriptions/${id}/cancel`, {
			status: "canceled",
		});
		return response.data;
	},

	async pause(id: string): Promise<Subscription> {
		const response = await api.put(`/subscriptions/${id}/pause`, {
			status: "paused",
		});
		return response.data;
	},

	async activate(id: string): Promise<Subscription> {
		const response = await api.put(`/subscriptions/${id}/activate`, {
			status: "active",
		});
		return response.data;
	},
};

export default subscriptionService;
