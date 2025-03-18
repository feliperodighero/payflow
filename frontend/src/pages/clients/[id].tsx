import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ClientDetails } from "../../components/clients/ClientDetails";
import { ClientForm } from "../../components/clients/ClientForm";
import { Header } from "../../components/layout/Header";
import { useClients } from "../../hooks/useClients";
import { Client } from "../../types";

export function ClientDetailPage() {
	const { id } = useParams<{ id: string }>();
	const navigate = useNavigate();
	const { getClient, updateClient, deleteClient } = useClients();

	const [client, setClient] = useState<Client | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [isEditing, setIsEditing] = useState(false);

	useEffect(() => {
		async function loadClient() {
			try {
				if (id) {
					setLoading(true);
					const data = await getClient(id);
					setClient(data);
					setError(null);
				}
			} catch (error) {
				setError("Erro ao carregar dados do cliente");
				console.error(error);
			} finally {
				setLoading(false);
			}
		}

		loadClient();
	}, [id, getClient]);

	const handleEdit = () => {
		setIsEditing(true);
	};

	const handleDelete = async () => {
		try {
			if (
				id &&
				window.confirm("Tem certeza que deseja excluir este cliente?")
			) {
				await deleteClient(id);
				navigate("/clients");
			}
		} catch (error) {
			console.error("Erro ao excluir cliente:", error);
			// Implementar tratamento de erro
		}
	};

	const handleSubmit = async (data: any) => {
		try {
			if (id) {
				await updateClient(id, data);
				setClient({ ...client, ...data } as Client);
				setIsEditing(false);
			}
		} catch (error) {
			console.error("Erro ao atualizar cliente:", error);
			// Implementar tratamento de erro
		}
	};

	const handleBack = () => {
		if (isEditing) {
			setIsEditing(false);
		} else {
			navigate("/clients");
		}
	};

	if (loading) {
		return <div className="p-4">Carregando...</div>;
	}

	if (error || !client) {
		return (
			<div className="p-4 text-red-500">
				Erro: {error || "Cliente não encontrado"}
			</div>
		);
	}

	return (
		<div className="space-y-6">
			<Header title={isEditing ? "Editar Cliente" : "Detalhes do Cliente"} />

			<div className="max-w-2xl mx-auto px-6">
				{isEditing ? (
					<ClientForm initialData={client} onSubmit={handleSubmit} />
				) : (
					<ClientDetails
						client={client}
						onEdit={handleEdit}
						onDelete={handleDelete}
						onBack={handleBack}
					/>
				)}
			</div>
		</div>
	);
}

export default ClientDetailPage;
