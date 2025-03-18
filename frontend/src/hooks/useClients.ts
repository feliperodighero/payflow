import { useState, useCallback, useEffect } from "react";
import clientService from "../services/clientService";
import { Client } from "../types";
import { mockClients } from "../mocks/clients";

// Flag para usar dados mockados ou API
const USE_MOCK = true;

export function useClients() {
	const [clients, setClients] = useState<Client[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	// Carregar clientes ao inicializar
	useEffect(() => {
		fetchClients();
	}, []);

	const fetchClients = useCallback(async () => {
		try {
			setLoading(true);
			setError(null);

			let data: Client[];

			if (USE_MOCK) {
				// Usar dados mockados com delay simulado
				await new Promise((resolve) => setTimeout(resolve, 500));
				data = mockClients;
			} else {
				// Usar API real
				data = await clientService.getAll();
			}

			setClients(data);
			return data;
		} catch (err) {
			const errorMessage =
				err instanceof Error ? err.message : "Erro ao buscar clientes";
			setError(errorMessage);
			throw err;
		} finally {
			setLoading(false);
		}
	}, []);

	const getClient = useCallback(async (id: string) => {
		try {
			if (USE_MOCK) {
				// Simular delay
				await new Promise((resolve) => setTimeout(resolve, 300));
				const client = mockClients.find((c) => c.id === id);
				if (!client) {
					throw new Error(`Cliente com ID ${id} não encontrado`);
				}
				return client;
			} else {
				return await clientService.getById(id);
			}
		} catch (err) {
			const errorMessage =
				err instanceof Error ? err.message : "Erro ao buscar cliente";
			throw new Error(errorMessage);
		}
	}, []);

	const createClient = useCallback(
		async (client: Omit<Client, "id" | "createdAt" | "updatedAt">) => {
			try {
				if (USE_MOCK) {
					// Simular delay
					await new Promise((resolve) => setTimeout(resolve, 600));

					// Criar novo cliente com dados gerados
					const newClient: Client = {
						...client,
						id: Math.random().toString(36).substr(2, 9),
						createdAt: new Date().toISOString(),
						updatedAt: new Date().toISOString(),
					};

					// Atualizar estado local
					setClients((prev) => [...prev, newClient]);
					return newClient;
				} else {
					const newClient = await clientService.create(client);
					setClients((prev) => [...prev, newClient]);
					return newClient;
				}
			} catch (err) {
				const errorMessage =
					err instanceof Error ? err.message : "Erro ao criar cliente";
				throw new Error(errorMessage);
			}
		},
		[]
	);

	const updateClient = useCallback(
		async (id: string, client: Partial<Client>) => {
			try {
				if (USE_MOCK) {
					// Simular delay
					await new Promise((resolve) => setTimeout(resolve, 500));

					// Encontrar e atualizar cliente no array mock
					const index = mockClients.findIndex((c) => c.id === id);
					if (index === -1) {
						throw new Error(`Cliente com ID ${id} não encontrado`);
					}

					const updatedClient: Client = {
						...mockClients[index],
						...client,
						updatedAt: new Date().toISOString(),
					};

					// Atualizar estado local
					setClients((prev) =>
						prev.map((item) => (item.id === id ? updatedClient : item))
					);

					return updatedClient;
				} else {
					const updatedClient = await clientService.update(id, client);
					setClients((prev) =>
						prev.map((item) => (item.id === id ? updatedClient : item))
					);
					return updatedClient;
				}
			} catch (err) {
				const errorMessage =
					err instanceof Error ? err.message : "Erro ao atualizar cliente";
				throw new Error(errorMessage);
			}
		},
		[]
	);

	const deleteClient = useCallback(async (id: string) => {
		try {
			if (USE_MOCK) {
				// Simular delay
				await new Promise((resolve) => setTimeout(resolve, 400));

				// Verificar se cliente existe
				const clientExists = mockClients.some((c) => c.id === id);
				if (!clientExists) {
					throw new Error(`Cliente com ID ${id} não encontrado`);
				}

				// Atualizar estado local
				setClients((prev) => prev.filter((client) => client.id !== id));
			} else {
				await clientService.delete(id);
				setClients((prev) => prev.filter((client) => client.id !== id));
			}
		} catch (err) {
			const errorMessage =
				err instanceof Error ? err.message : "Erro ao excluir cliente";
			throw new Error(errorMessage);
		}
	}, []);

	return {
		clients,
		loading,
		error,
		fetchClients,
		getClient,
		createClient,
		updateClient,
		deleteClient,
	};
}

export default useClients;
