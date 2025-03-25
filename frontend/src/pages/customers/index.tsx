import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCustomers } from "../../hooks/useCustomers";
import { Input } from "../../components/ui/input";
import { MoreVertical, Plus } from "lucide-react";
import { Button } from "../../components/ui/button";

export function CustomersPage() {
	const navigate = useNavigate();
	const { customers, loading, error } = useCustomers();
	const [searchName, setSearchName] = useState("");
	const [searchEmail, setSearchEmail] = useState("");
	const [searchCPF, setSearchCPF] = useState("");
	const [searchDate, setSearchDate] = useState("");

	const handleCreateCustomer = () => {
		navigate("/customers/new");
	};

	if (loading) {
		return <div className="p-4">Carregando...</div>;
	}

	if (error) {
		return (
			<div className="p-4 text-red-500">Erro ao carregar clientes: {error}</div>
		);
	}

	const filteredCustomers = customers.filter((customer) => {
		const nameMatch = customer.name
			.toLowerCase()
			.includes(searchName.toLowerCase());
		const emailMatch = customer.email
			.toLowerCase()
			.includes(searchEmail.toLowerCase());
		const cpfMatch = customer.document?.includes(searchCPF) ?? false;
		return nameMatch && emailMatch && cpfMatch;
	});

	return (
		<div className="flex-1 bg-white p-6">
			<div className="max-w-[1200px] mx-auto">
				<div className="flex items-center justify-between mb-8">
					<div className="flex items-center gap-2">
						<h1 className="text-2xl font-semibold">Meus Clientes</h1>

						<span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full">
							Beta
						</span>
					</div>
					<div className="flex items-center gap-2">
						<Button
							onClick={handleCreateCustomer}
							className="bg-[--n-active] hover:bg-[--n-active]/90 text-white"
						>
							<Plus className="h-4 w-4 mr-2" />
							Adicionar cliente
						</Button>
					</div>
				</div>

				<div className="grid grid-cols-4 gap-4 mb-4">
					<div>
						<label className="block text-sm mb-1">Nome</label>
						<Input
							placeholder="Buscar..."
							value={searchName}
							onChange={(e) => setSearchName(e.target.value)}
							className="w-full"
						/>
					</div>
					<div>
						<label className="block text-sm mb-1">Email</label>
						<Input
							placeholder="Buscar..."
							value={searchEmail}
							onChange={(e) => setSearchEmail(e.target.value)}
							className="w-full"
						/>
					</div>
					<div>
						<label className="block text-sm mb-1">CPF</label>
						<Input
							placeholder="Buscar..."
							value={searchCPF}
							onChange={(e) => setSearchCPF(e.target.value)}
							className="w-full"
						/>
					</div>
					<div>
						<label className="block text-sm mb-1">Criado em</label>
						<Input type="date" className="w-full" />
					</div>
				</div>

				<div className="mt-4">
					{filteredCustomers.map((customer) => (
						<div
							key={customer.id}
							className="flex items-center py-2 px-4 hover:bg-gray-50 rounded-lg group"
							onClick={() => navigate(`/customers/${customer.id}`)}
							style={{ cursor: "pointer" }}
						>
							<div className="w-6">
								<input
									type="checkbox"
									className="h-4 w-4"
									onClick={(e) => e.stopPropagation()}
								/>
							</div>
							<div className="flex-1 ml-4">
								<div className="text-sm">{customer.name || "---"}</div>
							</div>
							<div className="flex-1">
								<div className="text-sm text-gray-600">{customer.email}</div>
							</div>
							<div className="flex-1">
								<div className="text-sm text-gray-600">
									{customer.document || "---"}
								</div>
							</div>
							<div className="flex-1">
								<div className="text-sm text-gray-600">
									{new Date(customer.createdAt).toLocaleDateString("pt-BR")}
								</div>
							</div>
							<button
								className="opacity-0 group-hover:opacity-100 transition-opacity"
								onClick={(e) => {
									e.stopPropagation();
									navigate(`/customers/${customer.id}`);
								}}
							>
								<MoreVertical className="h-5 w-5 text-gray-400" />
							</button>
						</div>
					))}

					{filteredCustomers.length === 0 && (
						<div className="text-center py-8 text-gray-500">
							Nenhum cliente encontrado.
						</div>
					)}
				</div>
			</div>
		</div>
	);
}

export default CustomersPage;
