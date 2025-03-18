import React from "react";
import { Client } from "../../types";

interface ClientDetailsProps {
	client: Client;
	onEdit: () => void;
	onDelete: () => void;
	onBack: () => void;
}

export function ClientDetails({
	client,
	onEdit,
	onDelete,
	onBack,
}: ClientDetailsProps) {
	return (
		<div className="space-y-6 p-4 bg-white rounded-lg shadow">
			<div className="flex items-center justify-between">
				<h2 className="text-xl font-bold">Detalhes do Cliente</h2>
				<button
					onClick={onBack}
					className="px-3 py-1 text-sm border rounded-md"
				>
					Voltar
				</button>
			</div>

			<div className="space-y-4">
				<div>
					<h3 className="text-sm font-medium text-gray-500">Nome</h3>
					<p className="mt-1">{client.name}</p>
				</div>

				<div>
					<h3 className="text-sm font-medium text-gray-500">Email</h3>
					<p className="mt-1">{client.email}</p>
				</div>

				<div>
					<h3 className="text-sm font-medium text-gray-500">Telefone</h3>
					<p className="mt-1">{client.phone}</p>
				</div>

				<div>
					<h3 className="text-sm font-medium text-gray-500">Criado em</h3>
					<p className="mt-1">
						{new Date(client.createdAt).toLocaleDateString()}
					</p>
				</div>
			</div>

			<div className="flex space-x-2 pt-4">
				<button
					onClick={onEdit}
					className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium"
				>
					Editar
				</button>
				<button
					onClick={onDelete}
					className="px-4 py-2 bg-red-600 text-white rounded-md text-sm font-medium"
				>
					Excluir
				</button>
			</div>
		</div>
	);
}

export default ClientDetails;
