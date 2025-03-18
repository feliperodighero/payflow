import React from "react";
import { useNavigate } from "react-router-dom";
import { ClientForm } from "../../components/clients/ClientForm";
import { Header } from "../../components/layout/Header";
import { useClients } from "../../hooks/useClients";

export function NewClientPage() {
	const navigate = useNavigate();
	const { createClient } = useClients();

	const handleSubmit = async (data: any) => {
		try {
			await createClient(data);
			navigate("/clients");
		} catch (error) {
			console.error("Erro ao criar cliente:", error);
			// Implementar tratamento de erro
		}
	};

	const handleCancel = () => {
		navigate("/clients");
	};

	return (
		<div className="space-y-6">
			<Header title="Novo Cliente" />

			<div className="max-w-2xl mx-auto px-6">
				<div className="flex justify-between items-center mb-6">
					<h1 className="text-xl font-semibold">Criar Cliente</h1>
					<button
						onClick={handleCancel}
						className="px-3 py-1 border rounded-md text-sm"
					>
						Voltar
					</button>
				</div>

				<ClientForm onSubmit={handleSubmit} />
			</div>
		</div>
	);
}

export default NewClientPage;
