import { useState, useCallback } from "react";
import clientService from "../services/clientService";
import { Client } from "../types";

export function useClients() {
	const [clients, setClients] = useState<Client[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const fetchClients = useCallback(async () => {
		try {
			setLoading(true);
			setError(null);

			const data = await clientService.getAll();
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
			return await clientService.getById(id);
		} catch (err) {
			const errorMessage =
				err instanceof Error ? err.message : "Erro ao buscar cliente";
			throw new Error(errorMessage);
		}
	}, []);

	const createClient = useCallback(
		async (client: Omit<Client, "id" | "createdAt">) => {
			try {
				const newClient = await clientService.create(client);
				setClients((prev) => [...prev, newClient]);
				return newClient;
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
				const updatedClient = await clientService.update(id, client);
				setClients((prev) =>
					prev.map((item) => (item.id === id ? updatedClient : item))
				);
				return updatedClient;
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
			await clientService.delete(id);
			setClients((prev) => prev.filter((client) => client.id !== id));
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
