import React, { useState, useEffect } from "react";
import { Customer, Invoice, Subscription, PaymentMethod } from "../../types";
import { Button } from "../ui/button";
import { X, Plus } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import useInvoices from "../../hooks/useInvoices";
import useSubscriptions from "../../hooks/useSubscriptions";
import usePaymentMethods from "../../hooks/usePaymentMethods";

interface CustomerSidebarProps {
	customer: Customer | null;
	onClose: () => void;
}

export function CustomerSidebar({ customer, onClose }: CustomerSidebarProps) {
	const [activeTab, setActiveTab] = useState("details");
	const { getClientInvoices } = useInvoices();
	const { getClientSubscriptions } = useSubscriptions();
	const { getClientPaymentMethods } = usePaymentMethods();

	const [customerInvoices, setCustomerInvoices] = useState<Invoice[]>([]);
	const [customerSubscriptions, setCustomerSubscriptions] = useState<
		Subscription[]
	>([]);
	const [customerPaymentMethods, setCustomerPaymentMethods] = useState<
		PaymentMethod[]
	>([]);

	// Adaptação para usar o ID do customer
	useEffect(() => {
		if (customer) {
			// As funções agora retornam arrays diretamente
			setCustomerInvoices(getClientInvoices(customer.id));
			setCustomerSubscriptions(getClientSubscriptions(customer.id));
			setCustomerPaymentMethods(getClientPaymentMethods(customer.id));
		}
	}, [
		customer,
		getClientInvoices,
		getClientSubscriptions,
		getClientPaymentMethods,
	]);

	if (!customer) return null;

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
	const formatCurrency = (value: number) => {
		return new Intl.NumberFormat("pt-BR", {
			style: "currency",
			currency: "BRL",
		}).format(value);
	};

	// Formata data
	const formatDate = (dateString: string) => {
		return new Date(dateString).toLocaleDateString("pt-BR");
	};

	return (
		<div className="fixed inset-y-0 right-0 w-96 bg-white shadow-lg overflow-y-auto z-50">
			<div className="p-4 flex justify-between items-center">
				<div>
					<h2 className="font-semibold text-lg">{customer.name}</h2>
					<p className="text-xs text-[--texto-inactive]">#{customer.id}</p>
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
							<div className="p-3 border border-[--borda] focus-within:border-[--n-active] focus-within:ring-1 focus-within:ring-[--n-active] rounded-md">
								<h3 className="small-text text-[--texto-inactive]">Nome</h3>
								<input
									type="text"
									className="w-full mt-1 font-normal text-16 leading-[19px] text-[--texto] bg-transparent outline-none"
									value={customer.name}
									readOnly
								/>
							</div>
						</div>

						<div className="mb-4">
							<div className="p-3 border border-[--borda] focus-within:border-[--n-active] focus-within:ring-1 focus-within:ring-[--n-active] rounded-md">
								<h3 className="small-text text-[--texto-inactive]">Email</h3>
								<input
									type="email"
									className="w-full mt-1 font-normal text-16 leading-[19px] text-[--texto] bg-transparent outline-none"
									value={customer.email}
									readOnly
								/>
							</div>
						</div>

						<div className="mb-4">
							<div className="p-3 border border-[--borda] focus-within:border-[--n-active] focus-within:ring-1 focus-within:ring-[--n-active] rounded-md">
								<h3 className="small-text text-[--texto-inactive]">Telefone</h3>
								<input
									type="tel"
									className="w-full mt-1 font-normal text-16 leading-[19px] text-[--texto] bg-transparent outline-none"
									value={customer.phone}
									readOnly
								/>
							</div>
						</div>
					</div>

					{/* Informações de faturamento */}
					<div className="pt-4">
						<h3 className="font-bold text-16 leading-[19px] mb-4 text-[--texto]">
							Informações de faturamento
						</h3>

						<div className="space-y-4">
							<div>
								<div className="p-3 border border-[--borda] focus-within:border-[--n-active] focus-within:ring-1 focus-within:ring-[--n-active] rounded-md">
									<h4 className="small-text text-[--texto-inactive]">País</h4>
									<input
										type="text"
										className="w-full mt-1 font-normal text-16 leading-[19px] text-[--texto] bg-transparent outline-none"
										value={customer.country || "Não informado"}
										readOnly
									/>
								</div>
							</div>

							<div>
								<div className="p-3 border border-[--borda] focus-within:border-[--n-active] focus-within:ring-1 focus-within:ring-[--n-active] rounded-md">
									<h4 className="small-text text-[--texto-inactive]">CEP</h4>
									<input
										type="text"
										className="w-full mt-1 font-normal text-16 leading-[19px] text-[--texto] bg-transparent outline-none"
										value="Não informado"
										readOnly
									/>
								</div>
							</div>
						</div>
					</div>

					{/* Informações fiscais */}
					<div className="pt-4">
						<h3 className="font-bold text-16 leading-[19px] mb-4 text-[--texto]">
							Informações fiscais
						</h3>

						<div className="space-y-4">
							<div className="flex items-start gap-3">
								<div className="flex-1">
									<div className="p-3 border border-[--borda] focus-within:border-[--n-active] focus-within:ring-1 focus-within:ring-[--n-active] rounded-md">
										<h4 className="small-text text-[--texto-inactive]">
											Documento
										</h4>
										<input
											type="text"
											className="w-full mt-1 font-normal text-16 leading-[19px] text-[--texto] bg-transparent outline-none"
											value={customer.docType?.toUpperCase() || "Não informado"}
											readOnly
										/>
									</div>
								</div>
								<div className="flex-1">
									<div className="p-3 border border-[--borda] focus-within:border-[--n-active] focus-within:ring-1 focus-within:ring-[--n-active] rounded-md">
										<h4 className="small-text text-[--texto-inactive]">
											{customer.docType?.toUpperCase() || "Número"}
										</h4>
										<input
											type="text"
											className="w-full mt-1 font-normal text-16 leading-[19px] text-[--texto] bg-transparent outline-none"
											value={customer.document || "Não informado"}
											readOnly
										/>
									</div>
								</div>
							</div>
						</div>
					</div>

					{/* Informações da organização */}
					<div className="pt-4">
						<h3 className="font-bold text-16 leading-[19px] mb-4 text-[--texto]">
							Organização
						</h3>

						<div className="space-y-4">
							<div>
								<div className="p-3 border border-[--borda] focus-within:border-[--n-active] focus-within:ring-1 focus-within:ring-[--n-active] rounded-md">
									<h4 className="small-text text-[--texto-inactive]">
										ID da Organização
									</h4>
									<input
										type="text"
										className="w-full mt-1 font-normal text-16 leading-[19px] text-[--texto] bg-transparent outline-none"
										value={customer.organization?.id || "Não informado"}
										readOnly
									/>
								</div>
							</div>
						</div>
					</div>
				</TabsContent>

				<TabsContent value="invoices" className="p-6 space-y-4 mt-0">
					<h3 className="font-bold text-16 leading-[19px] mb-4 text-[--texto]">
						Faturas
					</h3>

					<div className="space-y-3">
						{customerInvoices.length === 0 ? (
							<div className="text-center py-8 text-[--texto-inactive]">
								<p className="font-normal text-16 leading-[19px]">
									Nenhuma fatura encontrada para este cliente.
								</p>
							</div>
						) : (
							customerInvoices.map((invoice) => (
								<div
									key={invoice.id}
									className="p-3 border border-[--borda] rounded-md"
								>
									<div className="flex justify-between items-center">
										<div>
											<h4 className="font-bold text-16 leading-[19px] text-[--texto]">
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
					<h3 className="font-bold text-16 leading-[19px] mb-4 text-[--texto]">
						Métodos de Pagamento
					</h3>

					{customerPaymentMethods.length === 0 ? (
						<div className="text-center py-8 text-[--texto-inactive]">
							<p className="font-normal text-16 leading-[19px]">
								Nenhum método de pagamento cadastrado.
							</p>
							<Button className="mt-4" variant="outline" size="sm">
								<Plus className="h-3 w-3 mr-2" />
								Adicionar método
							</Button>
						</div>
					) : (
						<div className="space-y-3">
							{customerPaymentMethods.map((method) => (
								<div
									key={method.id}
									className="p-3 border border-[--borda] rounded-md"
								>
									<div className="flex justify-between items-center">
										<div>
											{method.type === "credit_card" ? (
												<>
													<h4 className="font-bold text-16 leading-[19px] text-[--texto]">
														{method.brand}
													</h4>
													<p className="font-normal text-14 leading-[17px] text-[--texto-inactive]">
														•••• {method.lastFour}
													</p>
													<p className="font-normal text-14 leading-[17px] text-[--texto-inactive] mt-1">
														Expira em: {method.expiryDate}
													</p>
												</>
											) : (
												<h4 className="font-bold text-16 leading-[19px] text-[--texto]">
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
					<h3 className="font-bold text-16 leading-[19px] mb-4 text-[--texto]">
						Assinaturas
					</h3>

					{customerSubscriptions.length === 0 ? (
						<div className="text-center py-8 text-[--texto-inactive]">
							<p className="font-normal text-16 leading-[19px]">
								Nenhuma assinatura ativa para este cliente.
							</p>
						</div>
					) : (
						<div className="space-y-3">
							{customerSubscriptions.map((subscription) => (
								<div
									key={subscription.id}
									className="p-3 border border-[--borda] rounded-md"
								>
									<div className="flex justify-between items-center mb-2">
										<h4 className="font-bold text-16 leading-[19px] text-[--texto]">
											{subscription.name}
										</h4>
										<span
											className={`inline-block px-2 py-1 ${getStatusBadgeClass(
												subscription.status
											)} text-xs rounded-full`}
										>
											{translateStatus(subscription.status)}
										</span>
									</div>
									<p className="font-normal text-16 leading-[19px] text-[--texto-inactive]">
										{formatCurrency(subscription.price)}/
										{subscription.frequency === "monthly"
											? "mês"
											: subscription.frequency === "yearly"
											? "ano"
											: subscription.frequency === "quarterly"
											? "trimestre"
											: subscription.frequency}
									</p>
									<p className="font-normal text-14 leading-[17px] text-[--texto-inactive] mt-1">
										ID: {subscription.id}
									</p>
									<p className="font-normal text-14 leading-[17px] text-[--texto-inactive]">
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

export default CustomerSidebar;
