import React, { useState, useEffect } from "react";
import { Client, Invoice, Subscription, PaymentMethod } from "../../types";
import { Button } from "../ui/button";
import { X, Trash, Plus } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import useInvoices from "../../hooks/useInvoices";
import useSubscriptions from "../../hooks/useSubscriptions";
import usePaymentMethods from "../../hooks/usePaymentMethods";

interface ClientSidebarProps {
	client: Client | null;
	onClose: () => void;
}

export function ClientSidebar({ client, onClose }: ClientSidebarProps) {
	const [activeTab, setActiveTab] = useState("details");
	const { getClientInvoices } = useInvoices();
	const { getClientSubscriptions } = useSubscriptions();
	const { getClientPaymentMethods } = usePaymentMethods();

	const [clientInvoices, setClientInvoices] = useState<Invoice[]>([]);
	const [clientSubscriptions, setClientSubscriptions] = useState<
		Subscription[]
	>([]);
	const [clientPaymentMethods, setClientPaymentMethods] = useState<
		PaymentMethod[]
	>([]);

	useEffect(() => {
		if (client) {
			setClientInvoices(getClientInvoices(client.id));
			setClientSubscriptions(getClientSubscriptions(client.id));
			setClientPaymentMethods(getClientPaymentMethods(client.id));
		}
	}, [
		client,
		getClientInvoices,
		getClientSubscriptions,
		getClientPaymentMethods,
	]);

	if (!client) return null;

	// Mapeia status para cores
	const getStatusBadgeClass = (status: string) => {
		switch (status) {
			case "paid":
				return "bg-green-100 text-green-800";
			case "pending":
				return "bg-yellow-100 text-yellow-800";
			case "canceled":
				return "bg-red-100 text-red-800";
			case "expired":
				return "bg-red-100 text-red-800";
			case "active":
				return "bg-green-100 text-green-800";
			case "inactive":
				return "bg-gray-100 text-gray-800";
			case "paused":
				return "bg-blue-100 text-blue-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	// Traduz status
	const translateStatus = (status: string) => {
		switch (status) {
			case "paid":
				return "Pago";
			case "pending":
				return "Pendente";
			case "canceled":
				return "Cancelado";
			case "expired":
				return "Expirado";
			case "active":
				return "Ativo";
			case "inactive":
				return "Inativo";
			case "paused":
				return "Pausado";
			default:
				return status;
		}
	};

	// Formata valor para BRL
	const formatCurrency = (value: number | string) => {
		const numValue = typeof value === "string" ? parseFloat(value) : value;
		if (isNaN(numValue) || numValue === null || numValue === undefined) {
			console.warn("⚠️ Valor inválido para formatação de moeda:", value);
			return "⚠️ Deve ser apenas números";
		}
		return new Intl.NumberFormat("pt-BR", {
			style: "currency",
			currency: "BRL",
		}).format(numValue);
	};

	// Formata data
	const formatDate = (dateString: string) => {
		return new Date(dateString).toLocaleDateString("pt-BR");
	};

	return (
		<div className="fixed inset-y-0 right-0 w-96 bg-white shadow-lg overflow-y-auto z-50">
			<div className="p-4 flex justify-between items-center">
				<div>
					<h2 className="font-semibold text-lg">{client.name}</h2>
					<p className="text-xs text-[--texto-inactive]">#{client.id}</p>
				</div>
				<Button variant="ghost" size="icon" onClick={onClose}>
					<X className="h-4 w-4" />
				</Button>
			</div>

			<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
				<div>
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
					<div className="pt-4">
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
					<div className="pt-4">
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
					<div className="pt-4">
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
						{clientInvoices.length === 0 ? (
							<div className="text-center py-8 text-[--texto-inactive]">
								<p>Nenhuma fatura encontrada para este cliente.</p>
							</div>
						) : (
							clientInvoices.map((invoice) => (
								<div
									key={invoice.id}
									className="p-3 border border-[--borda] rounded-md"
								>
									<div className="flex justify-between items-center">
										<div>
											<h4 className="font-medium">
												{formatCurrency(invoice.value)}
											</h4>
											<p className="text-xs text-[--texto-inactive]">
												ID: {invoice.id}
											</p>
										</div>
										<div className="text-right">
											<span
												className={`inline-block px-2 py-1 ${getStatusBadgeClass(
													invoice.status
												)} text-xs rounded-full`}
											>
												{translateStatus(invoice.status)}
											</span>
											<p className="text-xs text-[--texto-inactive] mt-1">
												{formatDate(invoice.dueDate)}
											</p>
										</div>
									</div>
								</div>
							))
						)}
					</div>
				</TabsContent>

				<TabsContent value="payments" className="p-6 space-y-4 mt-0">
					<h3 className="font-medium mb-4">Métodos de Pagamento</h3>

					{clientPaymentMethods.length === 0 ? (
						<div className="text-center py-8 text-[--texto-inactive]">
							<p>Nenhum método de pagamento cadastrado.</p>
							<Button className="mt-4" variant="outline" size="sm">
								<Plus className="h-3 w-3 mr-2" />
								Adicionar método
							</Button>
						</div>
					) : (
						<div className="space-y-3">
							{clientPaymentMethods.map((method) => (
								<div
									key={method.id}
									className="p-3 border border-[--borda] rounded-md"
								>
									<div className="flex justify-between items-center">
										<div>
											{method.type === "credit_card" ? (
												<>
													<h4 className="font-medium">{method.brand}</h4>
													<p className="text-xs text-[--texto-inactive]">
														•••• {method.lastFour}
													</p>
													<p className="text-xs text-[--texto-inactive] mt-1">
														Expira em: {method.expiryDate}
													</p>
												</>
											) : (
												<h4 className="font-medium">
													{method.type === "pix"
														? "PIX"
														: method.type === "boleto"
														? "Boleto"
														: method.type === "bank_account"
														? "Conta Bancária"
														: method.type}
												</h4>
											)}
										</div>
										<div className="text-right">
											{method.isDefault && (
												<span className="inline-block px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
													Padrão
												</span>
											)}
										</div>
									</div>
								</div>
							))}

							<div className="text-center mt-4">
								<Button variant="outline" size="sm">
									<Plus className="h-3 w-3 mr-2" />
									Adicionar método
								</Button>
							</div>
						</div>
					)}
				</TabsContent>

				<TabsContent value="subscriptions" className="p-6 space-y-4 mt-0">
					<h3 className="font-medium mb-4">Assinaturas</h3>

					{clientSubscriptions.length === 0 ? (
						<div className="text-center py-8 text-[--texto-inactive]">
							<p>Nenhuma assinatura ativa para este cliente.</p>
						</div>
					) : (
						<div className="space-y-3">
							{clientSubscriptions.map((subscription) => (
								<div
									key={subscription.id}
									className="p-3 border border-[--borda] rounded-md"
								>
									<div className="flex justify-between items-center mb-2">
										<h4 className="font-medium">{subscription.name}</h4>
										<span
											className={`inline-block px-2 py-1 ${getStatusBadgeClass(
												subscription.status
											)} text-xs rounded-full`}
										>
											{translateStatus(subscription.status)}
										</span>
									</div>
									<p className="text-sm text-[--texto-inactive]">
										{formatCurrency(subscription.price)}/
										{subscription.frequency === "monthly"
											? "mês"
											: subscription.frequency === "yearly"
											? "ano"
											: subscription.frequency === "quarterly"
											? "trimestre"
											: subscription.frequency}
									</p>
									<p className="text-xs text-[--texto-inactive] mt-1">
										ID: {subscription.id}
									</p>
									<p className="text-xs text-[--texto-inactive]">
										Próxima cobrança: {formatDate(subscription.nextBillingDate)}
									</p>
								</div>
							))}
						</div>
					)}
				</TabsContent>
			</Tabs>

			{/* Botões de ação */}
			<div className="p-6 pt-2 flex gap-2 mt-4">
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
