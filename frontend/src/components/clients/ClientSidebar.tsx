import React, { useState } from "react";
import { Client } from "../../types";
import { Button } from "../ui/button";
import { X, Trash } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";

interface ClientSidebarProps {
	client: Client | null;
	onClose: () => void;
}

export function ClientSidebar({ client, onClose }: ClientSidebarProps) {
	const [activeTab, setActiveTab] = useState("details");

	if (!client) return null;

	return (
		<div className="fixed inset-y-0 right-0 w-96 bg-white border-l border-[--borda] shadow-lg overflow-y-auto z-50">
			<div className="p-4 border-b border-[--borda] flex justify-between items-center">
				<div>
					<h2 className="font-semibold text-lg">{client.name}</h2>
					<p className="text-xs text-[--texto-inactive]">#{client.id}</p>
				</div>
				<Button variant="ghost" size="icon" onClick={onClose}>
					<X className="h-4 w-4" />
				</Button>
			</div>

			<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
				<div className="border-b border-[--borda]">
					<TabsList className="grid grid-cols-4 bg-transparent h-auto p-0">
						<TabsTrigger
							value="details"
							className="data-[state=active]:border-b-2 data-[state=active]:border-[--n-active] data-[state=active]:text-[--n-active] rounded-none py-3 px-4 text-sm"
						>
							Detalhes
						</TabsTrigger>
						<TabsTrigger
							value="invoices"
							className="data-[state=active]:border-b-2 data-[state=active]:border-[--n-active] data-[state=active]:text-[--n-active] rounded-none py-3 px-4 text-sm"
						>
							Faturas
						</TabsTrigger>
						<TabsTrigger
							value="payments"
							className="data-[state=active]:border-b-2 data-[state=active]:border-[--n-active] data-[state=active]:text-[--n-active] rounded-none py-3 px-4 text-sm"
						>
							Pagamentos
						</TabsTrigger>
						<TabsTrigger
							value="subscriptions"
							className="data-[state=active]:border-b-2 data-[state=active]:border-[--n-active] data-[state=active]:text-[--n-active] rounded-none py-3 px-4 text-sm"
						>
							Assinaturas
						</TabsTrigger>
					</TabsList>
				</div>

				<TabsContent value="details" className="p-6 space-y-6 mt-0">
					{/* Informações básicas */}
					<div>
						<div className="mb-4">
							<h3 className="text-sm font-medium text-[--texto-inactive]">
								Nome
							</h3>
							<p className="mt-1">{client.name}</p>
						</div>

						<div className="mb-4">
							<h3 className="text-sm font-medium text-[--texto-inactive]">
								Email
							</h3>
							<p className="mt-1">{client.email}</p>
						</div>
					</div>

					{/* Informações de faturamento */}
					<div className="pt-4 border-t border-[--borda]">
						<h3 className="font-medium mb-4">Informações de faturamento</h3>

						<div className="space-y-4">
							<div>
								<h4 className="text-sm font-medium text-[--texto-inactive]">
									País
								</h4>
								<p className="mt-1">{client.country || "Não informado"}</p>
							</div>

							<div>
								<h4 className="text-sm font-medium text-[--texto-inactive]">
									CEP
								</h4>
								<p className="mt-1">99704-094</p>
							</div>

							<div>
								<h4 className="text-sm font-medium text-[--texto-inactive]">
									Endereço
								</h4>
								<p className="mt-1">Rua Clementina Rossi</p>
							</div>

							<div>
								<h4 className="text-sm font-medium text-[--texto-inactive]">
									Número
								</h4>
								<p className="mt-1">585</p>
							</div>

							<div>
								<h4 className="text-sm font-medium text-[--texto-inactive]">
									Estado
								</h4>
								<p className="mt-1">Rio Grande do Sul</p>
							</div>

							<div>
								<h4 className="text-sm font-medium text-[--texto-inactive]">
									Cidade
								</h4>
								<p className="mt-1">Erechim</p>
							</div>
						</div>
					</div>

					{/* Informações de localização */}
					<div className="pt-4 border-t border-[--borda]">
						<h3 className="font-medium mb-4">Localização</h3>

						<div className="space-y-4">
							<div>
								<h4 className="text-sm font-medium text-[--texto-inactive]">
									Idioma
								</h4>
								<p className="mt-1">Português</p>
							</div>

							<div>
								<h4 className="text-sm font-medium text-[--texto-inactive]">
									Moeda
								</h4>
								<p className="mt-1">BRL - Real Brasileiro</p>
							</div>
						</div>
					</div>

					{/* Informações fiscais */}
					<div className="pt-4 border-t border-[--borda]">
						<h3 className="font-medium mb-4">Informações fiscais</h3>

						<div className="space-y-4">
							<div className="flex items-start gap-3">
								<div className="flex-1">
									<h4 className="text-sm font-medium text-[--texto-inactive]">
										Documento
									</h4>
									<p className="mt-1">BR-CPF</p>
								</div>
								<div className="flex-1">
									<h4 className="text-sm font-medium text-[--texto-inactive]">
										CPF
									</h4>
									<p className="mt-1">{client.document || "Não informado"}</p>
								</div>
								<div className="flex items-center justify-center pt-5">
									<Button variant="ghost" size="icon" className="text-red-500">
										<Trash className="h-4 w-4" />
									</Button>
								</div>
							</div>
						</div>
					</div>
				</TabsContent>

				<TabsContent value="invoices" className="p-6 space-y-4 mt-0">
					<h3 className="font-medium mb-4">Faturas</h3>

					<div className="space-y-3">
						{/* Fatura 1 */}
						<div className="p-3 border border-[--borda] rounded-md">
							<div className="flex justify-between items-center">
								<div>
									<h4 className="font-medium">R$ 99,00</h4>
									<p className="text-xs text-[--texto-inactive]">
										ID: 19JDNBE-IKLQ
									</p>
								</div>
								<div className="text-right">
									<span className="inline-block px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
										Pago
									</span>
									<p className="text-xs text-[--texto-inactive] mt-1">
										30/12/2010
									</p>
								</div>
							</div>
						</div>

						{/* Fatura 2 */}
						<div className="p-3 border border-[--borda] rounded-md">
							<div className="flex justify-between items-center">
								<div>
									<h4 className="font-medium">R$ 99,00</h4>
									<p className="text-xs text-[--texto-inactive]">
										ID: 19JDNBE-IKLQ
									</p>
								</div>
								<div className="text-right">
									<span className="inline-block px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
										Pendente
									</span>
									<p className="text-xs text-[--texto-inactive] mt-1">
										30/12/2010
									</p>
								</div>
							</div>
						</div>

						{/* Fatura 3 */}
						<div className="p-3 border border-[--borda] rounded-md">
							<div className="flex justify-between items-center">
								<div>
									<h4 className="font-medium">R$ 99,00</h4>
									<p className="text-xs text-[--texto-inactive]">
										ID: 19JDNBE-IKLQ
									</p>
								</div>
								<div className="text-right">
									<span className="inline-block px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">
										Cancelado
									</span>
									<p className="text-xs text-[--texto-inactive] mt-1">
										30/12/2010
									</p>
								</div>
							</div>
						</div>
					</div>
				</TabsContent>

				<TabsContent value="payments" className="p-6 space-y-4 mt-0">
					<h3 className="font-medium mb-4">Métodos de Pagamento</h3>

					<div className="text-center py-8 text-[--texto-inactive]">
						<p>Nenhum método de pagamento cadastrado.</p>
						<Button className="mt-4" variant="outline" size="sm">
							Adicionar método
						</Button>
					</div>
				</TabsContent>

				<TabsContent value="subscriptions" className="p-6 space-y-4 mt-0">
					<h3 className="font-medium mb-4">Assinaturas</h3>

					{/* Assinatura ativa */}
					<div className="p-3 border border-[--borda] rounded-md">
						<div className="flex justify-between items-center mb-2">
							<h4 className="font-medium">Corporativo</h4>
							<span className="inline-block px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
								Ativo
							</span>
						</div>
						<p className="text-sm text-[--texto-inactive]">R$ 99/mês</p>
						<p className="text-xs text-[--texto-inactive] mt-1">
							ID: 19JDNBE-IKLQ
						</p>
					</div>
				</TabsContent>
			</Tabs>

			{/* Botões de ação */}
			<div className="p-6 pt-2 flex gap-2 border-t border-[--borda] mt-4">
				<Button className="w-1/2" variant="outline" onClick={onClose}>
					Cancelar
				</Button>
				<Button className="w-1/2" onClick={onClose}>
					Salvar
				</Button>
			</div>
		</div>
	);
}

export default ClientSidebar;
