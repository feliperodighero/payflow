import axios, { AxiosResponse } from "axios";
import { Client } from "../types";
import { mockClients } from "../mocks/clients";
import { mockInvoices } from "../mocks/invoices";
import { mockSubscriptions } from "../mocks/subscriptions";
import { mockPaymentMethods } from "../mocks/paymentMethods";

const baseURL = import.meta.env.VITE_API_URL || "http://localhost:3333";

const api = axios.create({
	baseURL,
	headers: {
		"Content-Type": "application/json",
	},
});

// Mock para desenvolvimento
const useMockAPI = false;

// Função para criar resposta mockada no formato AxiosResponse
const createMockResponse = <T>(data: T): AxiosResponse<T> => {
	return {
		data,
		status: 200,
		statusText: "OK",
		headers: {},
		config: { headers: {} } as any,
	};
};

// Função para criar erros com formato consistente
const createMockError = (message: string, status: number = 404): Error => {
	const error = new Error(message);
	// Adicionamos a propriedade response para simular resposta da API
	(error as any).response = {
		status,
		data: { message },
	};
	return error;
};

if (useMockAPI) {
	// Sobrescrever métodos axios com respostas mockadas
	api.get = async <T>(url: string): Promise<AxiosResponse<T>> => {
		await new Promise((resolve) => setTimeout(resolve, 500)); // Simular latência de rede

		// Rotas de clientes
		if (url === "/clients") {
			return createMockResponse<T>(mockClients as unknown as T);
		}

		if (url.startsWith("/clients/")) {
			const parts = url.split("/");
			const id = parts[2];

			// Verificar se é uma subrota (invoices, subscriptions, payment-methods)
			if (parts.length > 3) {
				const resourceType = parts[3];

				// Rota para invoices de um cliente
				if (resourceType === "invoices") {
					const client = mockClients.find((c) => c.id === id);

					if (!client) {
						throw createMockError(`Cliente com ID ${id} não encontrado`);
					}

					const clientInvoices = mockInvoices.filter(
						(invoice) => invoice.clientId === id
					);
					return createMockResponse<T>(clientInvoices as unknown as T);
				}

				// Rota para subscriptions de um cliente
				if (resourceType === "subscriptions") {
					const client = mockClients.find((c) => c.id === id);

					if (!client) {
						throw createMockError(`Cliente com ID ${id} não encontrado`);
					}

					const clientSubscriptions = mockSubscriptions.filter(
						(sub) => sub.clientId === id
					);
					return createMockResponse<T>(clientSubscriptions as unknown as T);
				}

				// Rota para payment-methods de um cliente
				if (resourceType === "payment-methods") {
					const client = mockClients.find((c) => c.id === id);

					if (!client) {
						throw createMockError(`Cliente com ID ${id} não encontrado`);
					}

					const clientPaymentMethods = mockPaymentMethods.filter(
						(pm) => pm.clientId === id
					);
					return createMockResponse<T>(clientPaymentMethods as unknown as T);
				}
			} else {
				// Busca de cliente por id
				const client = mockClients.find((c) => c.id === id);

				if (client) {
					return createMockResponse<T>(client as unknown as T);
				}

				throw createMockError(`Cliente com ID ${id} não encontrado`);
			}
		}

		// Rotas de faturas
		if (url === "/invoices") {
			return createMockResponse<T>(mockInvoices as unknown as T);
		}

		if (url.startsWith("/invoices/")) {
			const parts = url.split("/");
			const id = parts[2];

			const invoice = mockInvoices.find((i) => i.id === id);

			if (invoice) {
				return createMockResponse<T>(invoice as unknown as T);
			}

			throw createMockError(`Fatura com ID ${id} não encontrada`);
		}

		// Rotas de assinaturas
		if (url === "/subscriptions") {
			return createMockResponse<T>(mockSubscriptions as unknown as T);
		}

		if (url.startsWith("/subscriptions/")) {
			const id = url.split("/")[2];
			const subscription = mockSubscriptions.find((s) => s.id === id);

			if (subscription) {
				return createMockResponse<T>(subscription as unknown as T);
			}

			throw createMockError(`Assinatura com ID ${id} não encontrada`);
		}

		// Rotas de métodos de pagamento
		if (url === "/payment-methods") {
			return createMockResponse<T>(mockPaymentMethods as unknown as T);
		}

		if (url.startsWith("/payment-methods/")) {
			const id = url.split("/")[2];
			const paymentMethod = mockPaymentMethods.find((p) => p.id === id);

			if (paymentMethod) {
				return createMockResponse<T>(paymentMethod as unknown as T);
			}

			throw createMockError(`Método de pagamento com ID ${id} não encontrado`);
		}

		throw createMockError("Endpoint não implementado no mock");
	};

	api.post = async <T>(
		url: string,
		data: unknown
	): Promise<AxiosResponse<T>> => {
		await new Promise((resolve) => setTimeout(resolve, 500));

		if (url === "/clients") {
			const newClient: Client = {
				...(data as Partial<Client>),
				id: Math.random().toString(36).substring(2, 9),
				createdAt: new Date().toISOString(),
			};

			mockClients.push(newClient);
			return createMockResponse<T>(newClient as unknown as T);
		}

		throw createMockError("Endpoint não implementado no mock", 501);
	};

	api.put = async <T>(
		url: string,
		data: unknown
	): Promise<AxiosResponse<T>> => {
		await new Promise((resolve) => setTimeout(resolve, 500));

		if (url.startsWith("/clients/")) {
			const id = url.split("/")[2];
			const index = mockClients.findIndex((c) => c.id === id);

			if (index >= 0) {
				const updatedClient = {
					...mockClients[index],
					...(data as Partial<Client>),
				};
				mockClients[index] = updatedClient;
				return createMockResponse<T>(updatedClient as unknown as T);
			}

			throw createMockError(`Cliente com ID ${id} não encontrado`);
		}

		throw createMockError("Endpoint não implementado no mock", 501);
	};

	api.delete = async <T>(url: string): Promise<AxiosResponse<T>> => {
		await new Promise((resolve) => setTimeout(resolve, 500));

		if (url.startsWith("/clients/")) {
			const id = url.split("/")[2];
			const index = mockClients.findIndex((c) => c.id === id);

			if (index >= 0) {
				mockClients.splice(index, 1);
				return createMockResponse<T>({} as T);
			}

			throw createMockError(`Cliente com ID ${id} não encontrado`);
		}

		throw createMockError("Endpoint não implementado no mock", 501);
	};
} else {
	// Interceptor para adicionar token de autenticação
	api.interceptors.request.use(
		(config) => {
			const token = localStorage.getItem("@payflow:token");
			if (token) {
				config.headers.Authorization = `Bearer ${token}`;
			}
			return config;
		},
		(error) => {
			return Promise.reject(error);
		}
	);

	// Interceptor para tratamento de erros
	api.interceptors.response.use(
		(response) => response,
		(error) => {
			if (error.response?.status === 401) {
				// Tratar erro de autenticação
				localStorage.removeItem("@payflow:token");
				// Redirecionar para login
				window.location.href = "/login";
			}
			return Promise.reject(error);
		}
	);
}

export default api;
