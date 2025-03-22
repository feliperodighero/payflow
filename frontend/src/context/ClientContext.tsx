import React, {
	createContext,
	useContext,
	ReactNode,
	useCallback,
} from "react";
import { Client } from "../types";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../services/queryClient";
import { clientService } from "../services/clientService";
import useAuth from "../hooks/useAuth";

interface ClientContextData {
	clients: Client[];
	loading: boolean;
	error: string | null;
	fetchClients: () => Promise<Client[]>;
	getClient: (id: string) => Promise<Client>;
	createClient: (client: Omit<Client, "id" | "createdAt">) => Promise<Client>;
	updateClient: (id: string, client: Partial<Client>) => Promise<Client>;
	deleteClient: (id: string) => Promise<void>;
}

const ClientContext = createContext<ClientContextData>({} as ClientContextData);

interface ClientProviderProps {
	children: ReactNode;
}

export function ClientProvider({ children }: ClientProviderProps) {
	const { isAuthenticated } = useAuth();

	// Query para listar clientes
	const clientsQuery = useQuery({
		queryKey: ["clients"],
		queryFn: () => clientService.getAll(),
		staleTime: 5 * 60 * 1000, // 5 minutos
		enabled: isAuthenticated, // Só busca se o usuário estiver autenticado
	});

	// Função para obter um cliente específico
	const getClient = useCallback((id: string) => {
		return queryClient.fetchQuery({
			queryKey: ["client", id],
			queryFn: () => clientService.getById(id),
			staleTime: 5 * 60 * 1000,
		});
	}, []);

	return (
		<ClientContext.Provider
			value={{
				clients: clientsQuery.data || [],
				loading: clientsQuery.isLoading,
				error: clientsQuery.error
					? (clientsQuery.error as Error).message
					: null,
				fetchClients: async () => clientService.getAll(),
				getClient,
				createClient: async (client) => clientService.create(client),
				updateClient: async (id, client) => clientService.update(id, client),
				deleteClient: async (id) => clientService.delete(id),
			}}
		>
			{children}
		</ClientContext.Provider>
	);
}

export function useClientContext(): ClientContextData {
	const context = useContext(ClientContext);

	if (!context) {
		throw new Error(
			"useClientContext deve ser usado dentro de um ClientProvider"
		);
	}

	return context;
}

export default ClientContext;
