import axios, { AxiosResponse } from "axios";
import { Client } from "../types";
import { mockClients } from "../mocks/clients";

const baseURL = import.meta.env.VITE_API_URL || "http://localhost:3333";

const api = axios.create({
	baseURL,
	headers: {
		"Content-Type": "application/json",
	},
});

// Mock para desenvolvimento
const useMockAPI = true;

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

if (useMockAPI) {
	// Sobrescrever métodos axios com respostas mockadas
	api.get = async <T>(url: string): Promise<AxiosResponse<T>> => {
		await new Promise((resolve) => setTimeout(resolve, 500)); // Simular latência de rede

		if (url === "/clients") {
			return createMockResponse<T>(mockClients as unknown as T);
		}

		if (url.startsWith("/clients/")) {
			const id = url.split("/").pop();
			const client = mockClients.find((c) => c.id === id);

			if (client) {
				return createMockResponse<T>(client as unknown as T);
			}

			throw new Error("Cliente não encontrado");
		}

		throw new Error("Endpoint não implementado no mock");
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

		throw new Error("Endpoint não implementado no mock");
	};

	api.put = async <T>(
		url: string,
		data: unknown
	): Promise<AxiosResponse<T>> => {
		await new Promise((resolve) => setTimeout(resolve, 500));

		if (url.startsWith("/clients/")) {
			const id = url.split("/").pop();
			const index = mockClients.findIndex((c) => c.id === id);

			if (index >= 0) {
				const updatedClient = {
					...mockClients[index],
					...(data as Partial<Client>),
				};
				mockClients[index] = updatedClient;
				return createMockResponse<T>(updatedClient as unknown as T);
			}

			throw new Error("Cliente não encontrado");
		}

		throw new Error("Endpoint não implementado no mock");
	};

	api.delete = async <T>(url: string): Promise<AxiosResponse<T>> => {
		await new Promise((resolve) => setTimeout(resolve, 500));

		if (url.startsWith("/clients/")) {
			const id = url.split("/").pop();
			const index = mockClients.findIndex((c) => c.id === id);

			if (index >= 0) {
				mockClients.splice(index, 1);
				return createMockResponse<T>({} as T);
			}

			throw new Error("Cliente não encontrado");
		}

		throw new Error("Endpoint não implementado no mock");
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
