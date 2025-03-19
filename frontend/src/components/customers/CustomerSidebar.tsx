import React, { useState, useEffect } from "react";
import { Customer, Invoice, Subscription, PaymentMethod } from "../../types";
import { Button } from "../ui/button";
import { X, Plus } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import useInvoices from "../../hooks/useInvoices";
import useSubscriptions from "../../hooks/useSubscriptions";
import usePaymentMethods from "../../hooks/usePaymentMethods";
import { FormField } from "../ui/form-field";
import { InfoCard, StatusBadge, EmptyState } from "../ui/info-card";
import { SectionTitle } from "../ui/section-title";
import { formatCurrency, formatDate } from "../../lib/formatters";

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
							<FormField
								label="Nome"
								type="text"
								value={customer.name}
								readOnly
							/>
						</div>

						<div className="mb-4">
							<FormField
								label="Email"
								type="email"
								value={customer.email}
								readOnly
							/>
						</div>

						<div className="mb-4">
							<FormField
								label="Telefone"
								type="tel"
								value={customer.phone}
								readOnly
							/>
						</div>
					</div>

					{/* Informações de faturamento */}
					<div className="pt-4">
						<SectionTitle>Informações de faturamento</SectionTitle>

						<div className="space-y-4">
							<FormField
								label="País"
								type="text"
								value={customer.country || "Não informado"}
								readOnly
							/>

							<FormField
								label="CEP"
								type="text"
								value="Não informado"
								readOnly
							/>
						</div>
					</div>

					{/* Informações fiscais */}
					<div className="pt-4">
						<SectionTitle>Informações fiscais</SectionTitle>

						<div className="space-y-4">
							<div className="flex items-start gap-3">
								<div className="flex-1">
									<FormField
										label="Documento"
										type="text"
										value={customer.docType?.toUpperCase() || "Não informado"}
										readOnly
									/>
								</div>
								<div className="flex-1">
									<FormField
										label={customer.docType?.toUpperCase() || "Número"}
										type="text"
										value={customer.document || "Não informado"}
										readOnly
									/>
								</div>
							</div>
						</div>
					</div>

					{/* Informações da organização */}
					<div className="pt-4">
						<SectionTitle>Organização</SectionTitle>

						<div className="space-y-4">
							<FormField
								label="ID da Organização"
								type="text"
								value={customer.organization?.id || "Não informado"}
								readOnly
							/>
						</div>
					</div>
				</TabsContent>

				<TabsContent value="invoices" className="p-6 space-y-4 mt-0">
					<SectionTitle>Faturas</SectionTitle>

					<div className="space-y-3">
						{customerInvoices.length === 0 ? (
							<EmptyState message="Nenhuma fatura encontrada para este cliente." />
						) : (
							customerInvoices.map((invoice) => (
								<InfoCard
									key={invoice.id}
									title={formatCurrency(invoice.value)}
									subtitle={`ID: ${invoice.id}`}
									rightContent={
										<div>
											<StatusBadge status={invoice.status} />
											<p className="text-xs text-[--texto-inactive] mt-1">
												{formatDate(invoice.dueDate)}
											</p>
										</div>
									}
								/>
							))
						)}
					</div>
				</TabsContent>

				<TabsContent value="payments" className="p-6 space-y-4 mt-0">
					<SectionTitle>Métodos de Pagamento</SectionTitle>

					{customerPaymentMethods.length === 0 ? (
						<EmptyState
							message="Nenhum método de pagamento cadastrado."
							action={
								<Button variant="outline" size="sm">
									<Plus className="h-3 w-3 mr-2" />
									Adicionar método
								</Button>
							}
						/>
					) : (
						<div className="space-y-3">
							{customerPaymentMethods.map((method) => (
								<InfoCard
									key={method.id}
									title={
										method.type === "credit_card"
											? method.brand
											: method.type === "pix"
											? "PIX"
											: method.type === "boleto"
											? "Boleto"
											: method.type === "bank_account"
											? "Conta Bancária"
											: method.type
									}
									rightContent={
										method.isDefault && <StatusBadge status="default" />
									}
								>
									{method.type === "credit_card" && (
										<>
											<p className="font-normal text-14 leading-[17px] text-[--texto-inactive]">
												•••• {method.lastFour}
											</p>
											<p className="font-normal text-14 leading-[17px] text-[--texto-inactive] mt-1">
												Expira em: {method.expiryDate}
											</p>
										</>
									)}
								</InfoCard>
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
					<SectionTitle>Assinaturas</SectionTitle>

					{customerSubscriptions.length === 0 ? (
						<EmptyState message="Nenhuma assinatura ativa para este cliente." />
					) : (
						<div className="space-y-3">
							{customerSubscriptions.map((subscription) => (
								<InfoCard
									key={subscription.id}
									title={subscription.name}
									rightContent={<StatusBadge status={subscription.status} />}
									footerContent={
										<>
											<p className="text-xs text-[--texto-inactive]">
												ID: {subscription.id}
											</p>
											<p className="text-xs text-[--texto-inactive]">
												Próxima cobrança:{" "}
												{formatDate(subscription.nextBillingDate)}
											</p>
										</>
									}
								>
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
								</InfoCard>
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
