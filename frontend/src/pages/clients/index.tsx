import React from "react";
import { useNavigate } from "react-router-dom";
import { ClientList } from "../../components/clients/ClientList";
import { Header } from "../../components/layout/Header";
import { useClients } from "../../hooks/useClients";

export function ClientsPage() {
	const navigate = useNavigate();
	const { clients, loading, error } = useClients();

	const handleSelectClient = (id: string) => {
		navigate(`/clients/${id}`);
	};

	const handleCreateClient = () => {
		navigate("/clients/new");
	};

	if (loading) {
		return <div className="p-4">Carregando...</div>;
	}

	if (error) {
		return (
			<div className="p-4 text-red-500">Erro ao carregar clientes: {error}</div>
		);
	}

	return (
		<div className="space-y-6">
			<Header title="Clientes" />

			<div className="px-6">
				<div className="flex justify-between items-center mb-6">
					<h1 className="text-xl font-semibold">Gerenciar Clientes</h1>
					<button
						onClick={handleCreateClient}
						className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium"
					>
						Novo Cliente
					</button>
				</div>

				<ClientList clients={clients} onSelect={handleSelectClient} />
			</div>
		</div>
	);
}

export default ClientsPage;
