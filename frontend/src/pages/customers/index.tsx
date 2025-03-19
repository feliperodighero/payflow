import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCustomers } from "../../hooks/useCustomers";
import { Input } from "../../components/ui/input";
import { MoreVertical, Plus } from "lucide-react";
import { Button } from "../../components/ui/button";
import { CustomerSidebar } from "../../components/customers/CustomerSidebar";
import { Customer } from "../../types";

export function CustomersPage() {
	const navigate = useNavigate();
	const { customers, loading, error } = useCustomers();
	const [searchName, setSearchName] = useState("");
	const [searchEmail, setSearchEmail] = useState("");
	const [searchId, setSearchId] = useState("");
	const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
		null
	);

	const handleCreateCustomer = () => {
		navigate("/customers/new");
	};

	const handleSelectCustomer = (customer: Customer) => {
		setSelectedCustomer(customer);
	};

	const handleCloseSidebar = () => {
		setSelectedCustomer(null);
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
		const idMatch = customer.id.includes(searchId);
		return nameMatch && emailMatch && idMatch;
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
						<label className="block text-sm mb-1">Id</label>
						<Input
							placeholder="Buscar..."
							value={searchId}
							onChange={(e) => setSearchId(e.target.value)}
							className="w-full"
						/>
					</div>
					<div>
						<label className="block text-sm mb-1">Criado em</label>
						<Input type="date" className="w-full" />
					</div>
				</div>

				<div className="border rounded-md">
					<div className="grid grid-cols-4 gap-4 p-4 border-b bg-gray-50 font-medium text-sm">
						<div className="flex items-center">
							<input type="checkbox" className="mr-3 h-4 w-4" />
							<span>Nome</span>
						</div>
						<div>Email</div>
						<div>Id</div>
						<div className="flex items-center justify-between">
							<span>Criado em</span>
						</div>
					</div>

					{filteredCustomers.map((customer) => (
						<div
							key={customer.id}
							className="grid grid-cols-4 gap-4 p-4 border-b hover:bg-gray-50 text-sm"
							onClick={() => handleSelectCustomer(customer)}
							style={{ cursor: "pointer" }}
						>
							<div className="flex items-center">
								<input
									type="checkbox"
									className="mr-3 h-4 w-4"
									onClick={(e) => e.stopPropagation()}
								/>
								<span
									className={
										customer.name.includes("Calegari") ? "text-blue-500" : ""
									}
								>
									{customer.name}
								</span>
							</div>
							<div>{customer.email}</div>
							<div>{customer.id.substring(0, 18)}</div>
							<div className="flex items-center justify-between">
								<span>
									{new Date(customer.createdAt).toLocaleDateString("pt-BR", {
										day: "2-digit",
										month: "short",
										year: "numeric",
									})}
								</span>
								<button
									className="text-gray-400 hover:text-gray-600"
									onClick={(e) => {
										e.stopPropagation();
										handleSelectCustomer(customer);
									}}
								>
									<MoreVertical className="h-5 w-5" />
								</button>
							</div>
						</div>
					))}

					{filteredCustomers.length === 0 && (
						<div className="text-center py-8 text-gray-500">
							Nenhum cliente encontrado.
						</div>
					)}
				</div>
			</div>

			{selectedCustomer && (
				<CustomerSidebar
					customer={selectedCustomer}
					onClose={handleCloseSidebar}
				/>
			)}
		</div>
	);
}
