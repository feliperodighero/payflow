import React, {
	createContext,
	useContext,
	useState,
	useEffect,
	useCallback,
	ReactNode,
} from "react";
import { Client } from "../types";
import clientService from "../services/clientService";

interface ClientContextData {
	clients: Client[];
	loading: boolean;
	error: string | null;
	fetchClients: () => Promise<Client[]>;
	getClient: (id: string) => Promise<Client>;
	createClient: (
		client: Omit<Client, "id" | "createdAt" | "updatedAt">
	) => Promise<Client>;
	updateClient: (id: string, client: Partial<Client>) => Promise<Client>;
	deleteClient: (id: string) => Promise<void>;
}

const ClientContext = createContext<ClientContextData>({} as ClientContextData);

export const ClientProvider: React.FC<{ children: ReactNode }> = ({
	children,
}) => {
	const [clients, setClients] = useState<Client[]>([]);
	const [loading, setLoading] = useState<boolean>(true);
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
			const client = await clientService.getById(id);
			return client;
		} catch (err) {
			const errorMessage =
				err instanceof Error ? err.message : `Erro ao buscar cliente ${id}`;
			throw new Error(errorMessage);
		}
	}, []);

	const createClient = useCallback(
		async (client: Omit<Client, "id" | "createdAt" | "updatedAt">) => {
			try {
				const newClient = await clientService.create(client);
				setClients((prevClients) => [...prevClients, newClient]);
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
				setClients((prevClients) =>
					prevClients.map((c) => (c.id === id ? updatedClient : c))
				);
				return updatedClient;
			} catch (err) {
				const errorMessage =
					err instanceof Error
						? err.message
						: `Erro ao atualizar cliente ${id}`;
				throw new Error(errorMessage);
			}
		},
		[]
	);

	const deleteClient = useCallback(async (id: string) => {
		try {
			await clientService.delete(id);
			setClients((prevClients) =>
				prevClients.filter((client) => client.id !== id)
			);
		} catch (err) {
			const errorMessage =
				err instanceof Error ? err.message : `Erro ao excluir cliente ${id}`;
			throw new Error(errorMessage);
		}
	}, []);

	useEffect(() => {
		fetchClients();
	}, [fetchClients]);

	return (
		<ClientContext.Provider
			value={{
				clients,
				loading,
				error,
				fetchClients,
				getClient,
				createClient,
				updateClient,
				deleteClient,
			}}
		>
			{children}
		</ClientContext.Provider>
	);
};

export const useClientContext = () => {
	const context = useContext(ClientContext);

	if (!context) {
		throw new Error(
			"useClientContext deve ser usado dentro de um ClientProvider"
		);
	}

	return context;
};

export default ClientContext;
