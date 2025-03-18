import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useClients } from "../../hooks/useClients";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "../../components/ui/table";
import { MoreVertical } from "lucide-react";
import { cn } from "../../lib/utils";
import ClientSidebar from "../../components/clients/ClientSidebar";
import { Client } from "../../types";

export function ClientsPage() {
	const navigate = useNavigate();
	const { clients, loading, error, getClient } = useClients();
	const [searchTerm, setSearchTerm] = useState("");
	const [hoverIndex, setHoverIndex] = useState<number | null>(null);
	const [selectedClient, setSelectedClient] = useState<Client | null>(null);

	const handleSelectClient = async (id: string) => {
		try {
			const clientData = await getClient(id);
			setSelectedClient(clientData);
		} catch (error) {
			console.error("Erro ao carregar cliente:", error);
		}
	};

	const handleCreateClient = () => {
		navigate("/clients/new");
	};

	const handleCloseSidebar = () => {
		setSelectedClient(null);
	};

	const filteredClients = clients.filter(
		(client) =>
			client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
			client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
			client.id.toLowerCase().includes(searchTerm.toLowerCase())
	);

	if (loading) {
		return <div className="p-4">Carregando...</div>;
	}

	if (error) {
		return (
			<div className="p-4 text-red-500">Erro ao carregar clientes: {error}</div>
		);
	}

	return (
		<div className="flex-1 bg-[--n-background]">
			<header className="bg-white p-6 border-b border-[--borda]">
				<div className="flex items-center justify-between max-w-screen-xl mx-auto">
					<h2 className="heading-3">Clientes</h2>
					<Button
						className="bg-[--n-active] hover:bg-[--n-active]/90 text-white font-medium py-2 px-4 h-auto rounded-md"
						onClick={handleCreateClient}
					>
						New Client
					</Button>
				</div>
			</header>

			<div className="p-6 max-w-screen-xl mx-auto">
				<div className="bg-white rounded-lg overflow-hidden shadow-sm border border-[--borda]">
					<div className="py-3 px-4 border-b border-[--borda] flex justify-between items-center">
						<div className="flex gap-6">
							<div className="relative">
								<Input
									placeholder="Name"
									value={searchTerm}
									onChange={(e) => setSearchTerm(e.target.value)}
									className="h-9 w-[250px] rounded-md border-[--borda] pl-2 text-sm placeholder:text-[--texto-inactive]"
								/>
							</div>
							<div className="relative">
								<Input
									placeholder="Email"
									className="h-9 w-[250px] rounded-md border-[--borda] pl-2 text-sm placeholder:text-[--texto-inactive]"
									disabled
								/>
							</div>
							<div className="relative">
								<Input
									placeholder="Id"
									className="h-9 w-[250px] rounded-md border-[--borda] pl-2 text-sm placeholder:text-[--texto-inactive]"
									disabled
								/>
							</div>
							<div className="relative">
								<Input
									placeholder="Added at"
									className="h-9 w-[250px] rounded-md border-[--borda] pl-2 text-sm placeholder:text-[--texto-inactive]"
									disabled
								/>
							</div>
						</div>
					</div>

					<Table>
						<TableHeader className="bg-white">
							<TableRow className="border-b border-[--borda] hover:bg-white">
								<TableHead className="font-medium text-[--texto] small-text py-3 px-4 w-[30px]">
									<input type="checkbox" className="h-4 w-4" disabled />
								</TableHead>
								<TableHead className="font-medium text-[--texto] small-text py-3 px-4">
									Name
								</TableHead>
								<TableHead className="font-medium text-[--texto] small-text py-3 px-4">
									Email
								</TableHead>
								<TableHead className="font-medium text-[--texto] small-text py-3 px-4">
									Id
								</TableHead>
								<TableHead className="font-medium text-[--texto] small-text py-3 px-4 text-right">
									Added at
								</TableHead>
								<TableHead className="font-medium text-[--texto] small-text py-3 px-4 w-[20px]"></TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{filteredClients.length === 0 ? (
								<TableRow>
									<TableCell
										colSpan={6}
										className="h-24 text-center text-[--texto-inactive]"
									>
										Nenhum cliente encontrado.
									</TableCell>
								</TableRow>
							) : (
								filteredClients.map((client, index) => (
									<TableRow
										key={client.id}
										className={cn(
											"border-b border-[--borda] cursor-pointer transition-colors",
											hoverIndex === index
												? "bg-[--n-background]"
												: "hover:bg-[--n-background]"
										)}
										onClick={() => handleSelectClient(client.id)}
										onMouseEnter={() => setHoverIndex(index)}
										onMouseLeave={() => setHoverIndex(null)}
									>
										<TableCell className="py-3 px-4">
											<input type="checkbox" className="h-4 w-4" />
										</TableCell>
										<TableCell className="py-3 px-4">
											<span className={cn("normal-text font-medium")}>
												{client.name}
											</span>
										</TableCell>
										<TableCell className="py-3 px-4 normal-text text-[--texto]">
											{client.email}
										</TableCell>
										<TableCell className="py-3 px-4 ultra-small-text text-[--texto]">
											{client.id}
										</TableCell>
										<TableCell className="py-3 px-4 text-right small-text text-[--texto-nivel-2]">
											{new Date(client.createdAt).toLocaleDateString("pt-BR")}
										</TableCell>
										<TableCell className="py-3 px-4">
											<button className="text-[--texto-nivel-2] hover:text-[--texto]">
												<MoreVertical className="h-5 w-5" />
											</button>
										</TableCell>
									</TableRow>
								))
							)}
						</TableBody>
					</Table>
				</div>
			</div>

			{/* Barra lateral do cliente */}
			{selectedClient && (
				<ClientSidebar client={selectedClient} onClose={handleCloseSidebar} />
			)}
		</div>
	);
}

export default ClientsPage;
