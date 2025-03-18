import React from "react";
import { ClientItem } from "./ClientItem";
import { Client } from "../../types";

interface ClientListProps {
	clients: Client[];
	onSelect: (id: string) => void;
}

export function ClientList({ clients, onSelect }: ClientListProps) {
	return (
		<div className="space-y-4">
			<h2 className="text-xl font-bold">Lista de Clientes</h2>

			{clients.length === 0 ? (
				<p className="text-gray-500">Nenhum cliente encontrado.</p>
			) : (
				<div className="space-y-2">
					{clients.map((client) => (
						<ClientItem
							key={client.id}
							client={client}
							onClick={() => onSelect(client.id)}
						/>
					))}
				</div>
			)}
		</div>
	);
}

export default ClientList;
