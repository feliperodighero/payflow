import React, { createContext, useContext, ReactNode } from "react";
import { useClients } from "../hooks/useClients";
import { Client } from "../types";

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
	const clientsData = useClients();

	return (
		<ClientContext.Provider value={clientsData}>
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
