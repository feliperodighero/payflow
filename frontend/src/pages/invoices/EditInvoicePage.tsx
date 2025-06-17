import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Save, Edit, Trash2 } from "lucide-react";
import { Button } from "../../components/ui/button";
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "../../components/ui/select";
import { useInvoices } from "../../hooks/useInvoices";
import useCustomers from "../../hooks/useCustomers";
import { Invoice } from "../../types";
import { InvoiceStatus, PaymentMethodType } from "../../types/enums";

interface EditInvoiceFormData {
	customerId: string;
	subscriptionId?: string;
	amount: string;
	dueDate: string;
	status: InvoiceStatus;
	paymentMethod: PaymentMethodType;
	gatewayReference?: string;
}

// Função para formatar data para input
const formatDateForInput = (date: Date | string): string => {
	try {
		const dateObj = typeof date === "string" ? new Date(date) : date;
		return dateObj.toISOString().split("T")[0];
	} catch {
		return "";
	}
};

// Função para formatar moeda
const formatCurrency = (value: number): string => {
	return `R$ ${value.toFixed(2).replace(".", ",")}`;
};

// Função para formatar data
const formatDate = (dateString: string | Date): string => {
	try {
		const date =
			typeof dateString === "string" ? new Date(dateString) : dateString;
		return date.toLocaleDateString("pt-BR", {
			day: "2-digit",
			month: "2-digit",
			year: "numeric",
		});
	} catch {
		return "Data inválida";
	}
};

// Função para formatar data e hora
const formatDateTime = (dateString: string | Date): string => {
	try {
		const date =
			typeof dateString === "string" ? new Date(dateString) : dateString;
		return date.toLocaleString("pt-BR", {
			day: "2-digit",
			month: "2-digit",
			year: "numeric",
			hour: "2-digit",
			minute: "2-digit",
		});
	} catch {
		return "Data inválida";
	}
};

// Função para obter cor do status
const getStatusColor = (status: InvoiceStatus) => {
	switch (status) {
		case InvoiceStatus.PAID:
			return "bg-green-100 text-green-800 border-green-200";
		case InvoiceStatus.PENDING:
			return "bg-yellow-100 text-yellow-800 border-yellow-200";
		case InvoiceStatus.OVERDUE:
			return "bg-red-100 text-red-800 border-red-200";
		case InvoiceStatus.CANCELED:
			return "bg-gray-100 text-gray-800 border-gray-200";
		default:
			return "bg-gray-100 text-gray-800 border-gray-200";
	}
};

// Função para traduzir status
const translateStatus = (status: InvoiceStatus) => {
	switch (status) {
		case InvoiceStatus.PAID:
			return "Pago";
		case InvoiceStatus.PENDING:
			return "Pendente";
		case InvoiceStatus.OVERDUE:
			return "Vencido";
		case InvoiceStatus.CANCELED:
			return "Cancelado";
		default:
			return status;
	}
};

// Função para traduzir método de pagamento
const translatePaymentMethod = (method: PaymentMethodType) => {
	switch (method) {
		case PaymentMethodType.BOLETO:
			return "Boleto Bancário";
		case PaymentMethodType.PIX:
			return "PIX";
		case PaymentMethodType.CARTAO:
			return "Cartão de Crédito";
		default:
			return method;
	}
};

export function EditInvoicePage() {
	const { id } = useParams<{ id: string }>();
	const navigate = useNavigate();
	const { getInvoice, updateInvoice, deleteInvoice } = useInvoices();
	const { customers, fetchCustomers } = useCustomers();

	const [invoice, setInvoice] = useState<Invoice | null>(null);
	const [isEditing, setIsEditing] = useState(false);
	const [formData, setFormData] = useState<EditInvoiceFormData>({
		customerId: "",
		subscriptionId: "",
		amount: "",
		dueDate: "",
		status: InvoiceStatus.PENDING,
		paymentMethod: PaymentMethodType.BOLETO,
		gatewayReference: "",
	});
	const [errors, setErrors] = useState<Partial<EditInvoiceFormData>>({});
	const [loading, setLoading] = useState(true);
	const [submitting, setSubmitting] = useState(false);
	const [error, setError] = useState<string | null>(null);

	// Carregar dados da invoice
	useEffect(() => {
		const loadInvoice = async () => {
			if (!id) {
				setError("ID da fatura não fornecido");
				setLoading(false);
				return;
			}

			try {
				setLoading(true);
				setError(null);
				const [invoiceData] = await Promise.all([
					getInvoice(id),
					fetchCustomers(),
				]);

				setInvoice(invoiceData);

				// Preencher formulário com dados da invoice
				setFormData({
					customerId: invoiceData.customer.id,
					subscriptionId: invoiceData.subscription?.id || "",
					amount: invoiceData.amount.toString(),
					dueDate: formatDateForInput(invoiceData.dueDate),
					status: invoiceData.status as InvoiceStatus,
					paymentMethod: invoiceData.paymentMethod as PaymentMethodType,
					gatewayReference: invoiceData.gatewayReference || "",
				});
			} catch (err) {
				console.error("Erro ao carregar fatura:", err);
				setError(
					err instanceof Error ? err.message : "Erro ao carregar fatura"
				);
			} finally {
				setLoading(false);
			}
		};

		loadInvoice();
	}, [id, getInvoice, fetchCustomers]);

	// Função para validar o formulário
	const validateForm = useCallback((): boolean => {
		const newErrors: Partial<EditInvoiceFormData> = {};

		if (!formData.customerId.trim()) {
			newErrors.customerId = "Cliente é obrigatório";
		}

		if (!formData.amount.trim()) {
			newErrors.amount = "Valor é obrigatório";
		} else if (isNaN(Number(formData.amount)) || Number(formData.amount) <= 0) {
			newErrors.amount = "Valor deve ser um número válido maior que 0";
		}

		if (!formData.dueDate.trim()) {
			newErrors.dueDate = "Data de vencimento é obrigatória";
		}

		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	}, [formData]);

	// Função para lidar com mudanças nos inputs
	const handleInputChange = useCallback(
		(field: keyof EditInvoiceFormData, value: string) => {
			setFormData((prev) => ({ ...prev, [field]: value }));
			// Limpar erro do campo quando o usuário começar a digitar
			setErrors((prev) => ({ ...prev, [field]: undefined }));
		},
		[]
	);

	// Função para submeter o formulário
	const handleSubmit = useCallback(
		async (e: React.FormEvent) => {
			e.preventDefault();

			if (!validateForm() || !invoice) return;

			try {
				setSubmitting(true);

				// Preparar dados para atualização
				const updateData = {
					customer: { id: formData.customerId },
					subscription: formData.subscriptionId
						? { id: formData.subscriptionId }
						: undefined,
					amount: parseFloat(formData.amount),
					dueDate: new Date(formData.dueDate),
					status: formData.status,
					paymentMethod: formData.paymentMethod,
					gatewayReference: formData.gatewayReference || undefined,
				};

				const updatedInvoice = await updateInvoice(invoice.id, updateData);
				setInvoice(updatedInvoice);
				setIsEditing(false);
				setError(null);
			} catch (err) {
				console.error("Erro ao atualizar fatura:", err);
				setError(
					err instanceof Error ? err.message : "Erro ao atualizar fatura"
				);
			} finally {
				setSubmitting(false);
			}
		},
		[formData, validateForm, invoice, updateInvoice]
	);

	// Função para cancelar edição
	const handleCancelEdit = useCallback(() => {
		setIsEditing(false);
		setErrors({});
		// Resetar para dados originais
		if (invoice) {
			setFormData({
				customerId: invoice.customer.id,
				subscriptionId: invoice.subscription?.id || "",
				amount: invoice.amount.toString(),
				dueDate: formatDateForInput(invoice.dueDate),
				status: invoice.status as InvoiceStatus,
				paymentMethod: invoice.paymentMethod as PaymentMethodType,
				gatewayReference: invoice.gatewayReference || "",
			});
		}
	}, [invoice]);

	// Função para excluir fatura
	const handleDelete = useCallback(async () => {
		if (!invoice) return;

		if (window.confirm("Tem certeza que deseja excluir esta fatura?")) {
			try {
				await deleteInvoice(invoice.id);
				navigate("/invoices");
			} catch (error) {
				console.error("❌ Erro ao excluir fatura:", error);
				setError(
					error instanceof Error ? error.message : "Erro ao excluir fatura"
				);
			}
		}
	}, [invoice, deleteInvoice, navigate]);

	// Estados de loading e erro
	if (loading) {
		return (
			<div className="flex-1 space-y-4 p-8 pt-6">
				<div className="flex items-center space-x-2">
					<Button
						variant="outline"
						size="icon"
						onClick={() => navigate("/invoices")}
					>
						<ArrowLeft className="h-4 w-4" />
					</Button>
					<h2 className="text-3xl font-bold tracking-tight">Carregando...</h2>
				</div>
				<div className="flex items-center justify-center h-64">
					<div className="text-center">
						<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
						<p className="mt-2 text-gray-600">Carregando dados da fatura...</p>
					</div>
				</div>
			</div>
		);
	}

	if (error) {
		return (
			<div className="flex-1 space-y-4 p-8 pt-6">
				<div className="flex items-center space-x-2">
					<Button
						variant="outline"
						size="icon"
						onClick={() => navigate("/invoices")}
					>
						<ArrowLeft className="h-4 w-4" />
					</Button>
					<h2 className="text-3xl font-bold tracking-tight">Erro</h2>
				</div>
				<Card>
					<CardContent className="pt-6">
						<div className="text-center">
							<h3 className="text-lg font-semibold mb-2">
								Erro ao carregar fatura
							</h3>
							<p className="text-gray-600 mb-4">{error}</p>
							<Button onClick={() => window.location.reload()}>
								Tentar novamente
							</Button>
						</div>
					</CardContent>
				</Card>
			</div>
		);
	}

	if (!invoice) {
		return (
			<div className="flex-1 space-y-4 p-8 pt-6">
				<div className="flex items-center space-x-2">
					<Button
						variant="outline"
						size="icon"
						onClick={() => navigate("/invoices")}
					>
						<ArrowLeft className="h-4 w-4" />
					</Button>
					<h2 className="text-3xl font-bold tracking-tight">
						Fatura não encontrada
					</h2>
				</div>
				<Card>
					<CardContent className="pt-6">
						<div className="text-center">
							<h3 className="text-lg font-semibold mb-2">
								Fatura não encontrada
							</h3>
							<p className="text-gray-600 mb-4">
								A fatura solicitada não foi encontrada ou você não tem permissão
								para editá-la.
							</p>
							<Button onClick={() => navigate("/invoices")}>
								Voltar para faturas
							</Button>
						</div>
					</CardContent>
				</Card>
			</div>
		);
	}

	return (
		<div className="flex-1 space-y-4 p-8 pt-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div className="flex items-center space-x-2">
					<Button
						variant="outline"
						size="icon"
						onClick={() => navigate("/invoices")}
					>
						<ArrowLeft className="h-4 w-4" />
					</Button>
					<div>
						<h2 className="text-3xl font-bold tracking-tight">
							{isEditing ? "Editar Fatura" : `Fatura #${invoice.id.slice(-8)}`}
						</h2>
						<p className="text-gray-600">
							{isEditing
								? "Atualize as informações da fatura"
								: "Detalhes completos da fatura"}
						</p>
					</div>
				</div>

				{/* Botões de ação - apenas no modo visualização */}
				{!isEditing && (
					<div className="flex items-center space-x-2">
						<Button
							variant="outline"
							onClick={() => setIsEditing(true)}
							disabled={submitting}
						>
							<Edit className="h-4 w-4 mr-2" />
							Editar
						</Button>
						<Button
							variant="outline"
							onClick={handleDelete}
							disabled={submitting}
							className="border-red-300 text-red-700 hover:bg-red-50"
						>
							<Trash2 className="h-4 w-4 mr-2" />
							Excluir
						</Button>
					</div>
				)}
			</div>

			{isEditing ? (
				/* Modo de Edição */
				<Card>
					<CardHeader>
						<CardTitle>Informações da Fatura</CardTitle>
					</CardHeader>
					<CardContent>
						<form onSubmit={handleSubmit} className="space-y-6">
							{/* Cliente */}
							<div className="space-y-2">
								<Label htmlFor="customer">Cliente *</Label>
								<Select
									value={formData.customerId}
									onValueChange={(value) =>
										handleInputChange("customerId", value)
									}
									disabled={submitting}
								>
									<SelectTrigger
										className={errors.customerId ? "border-red-500" : ""}
									>
										<SelectValue placeholder="Selecione um cliente" />
									</SelectTrigger>
									<SelectContent>
										{customers.map((customer) => (
											<SelectItem key={customer.id} value={customer.id}>
												{customer.name} ({customer.email})
											</SelectItem>
										))}
									</SelectContent>
								</Select>
								{errors.customerId && (
									<p className="text-sm text-red-500">{errors.customerId}</p>
								)}
							</div>

							{/* Assinatura (Opcional) */}
							<div className="space-y-2">
								<Label htmlFor="subscription">Assinatura (Opcional)</Label>
								<Input
									id="subscription"
									type="text"
									placeholder="ID da assinatura"
									value={formData.subscriptionId}
									onChange={(e) =>
										handleInputChange("subscriptionId", e.target.value)
									}
									disabled={submitting}
								/>
							</div>

							{/* Valor */}
							<div className="space-y-2">
								<Label htmlFor="amount">Valor *</Label>
								<Input
									id="amount"
									type="number"
									step="0.01"
									min="0"
									placeholder="0.00"
									value={formData.amount}
									onChange={(e) => handleInputChange("amount", e.target.value)}
									className={errors.amount ? "border-red-500" : ""}
									disabled={submitting}
								/>
								{errors.amount && (
									<p className="text-sm text-red-500">{errors.amount}</p>
								)}
							</div>

							{/* Data de Vencimento */}
							<div className="space-y-2">
								<Label htmlFor="dueDate">Data de Vencimento *</Label>
								<Input
									id="dueDate"
									type="date"
									value={formData.dueDate}
									onChange={(e) => handleInputChange("dueDate", e.target.value)}
									className={errors.dueDate ? "border-red-500" : ""}
									disabled={submitting}
								/>
								{errors.dueDate && (
									<p className="text-sm text-red-500">{errors.dueDate}</p>
								)}
							</div>

							{/* Status */}
							<div className="space-y-2">
								<Label htmlFor="status">Status</Label>
								<Select
									value={formData.status}
									onValueChange={(value) =>
										handleInputChange("status", value as InvoiceStatus)
									}
									disabled={submitting}
								>
									<SelectTrigger>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="pending">Pendente</SelectItem>
										<SelectItem value="paid">Pago</SelectItem>
										<SelectItem value="overdue">Vencido</SelectItem>
										<SelectItem value="canceled">Cancelado</SelectItem>
									</SelectContent>
								</Select>
							</div>

							{/* Forma de Pagamento */}
							<div className="space-y-2">
								<Label htmlFor="paymentMethod">Forma de Pagamento</Label>
								<Select
									value={formData.paymentMethod}
									onValueChange={(value) =>
										handleInputChange(
											"paymentMethod",
											value as PaymentMethodType
										)
									}
									disabled={submitting}
								>
									<SelectTrigger>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="boleto">Boleto Bancário</SelectItem>
										<SelectItem value="pix">PIX</SelectItem>
										<SelectItem value="cartão">Cartão de Crédito</SelectItem>
									</SelectContent>
								</Select>
							</div>

							{/* Gateway Reference */}
							<div className="space-y-2">
								<Label htmlFor="gatewayReference">Referência do Gateway</Label>
								<Input
									id="gatewayReference"
									type="text"
									placeholder="Referência externa do gateway de pagamento"
									value={formData.gatewayReference}
									onChange={(e) =>
										handleInputChange("gatewayReference", e.target.value)
									}
									disabled={submitting}
								/>
							</div>

							{/* Botões */}
							<div className="flex justify-end gap-3 pt-6">
								<Button
									type="button"
									variant="outline"
									onClick={handleCancelEdit}
									disabled={submitting}
								>
									Cancelar
								</Button>
								<Button
									type="submit"
									disabled={submitting}
									className="bg-blue-600 hover:bg-blue-700"
								>
									{submitting ? (
										<>
											<div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
											Salvando...
										</>
									) : (
										<>
											<Save className="h-4 w-4 mr-2" />
											Salvar Alterações
										</>
									)}
								</Button>
							</div>
						</form>
					</CardContent>
				</Card>
			) : (
				/* Modo de Visualização */
				<div className="grid gap-6 md:grid-cols-2">
					{/* Informações Básicas */}
					<Card>
						<CardHeader>
							<CardTitle>Informações Básicas</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div>
								<label className="text-sm font-medium text-gray-500">
									Valor
								</label>
								<p className="text-base font-medium">
									{formatCurrency(invoice.amount)}
								</p>
							</div>
							<div>
								<label className="text-sm font-medium text-gray-500">
									Status
								</label>
								<div className="mt-1">
									<Badge className={getStatusColor(invoice.status)}>
										{translateStatus(invoice.status)}
									</Badge>
								</div>
							</div>
							<div>
								<label className="text-sm font-medium text-gray-500">
									Data de Vencimento
								</label>
								<p className="text-base">{formatDate(invoice.dueDate)}</p>
							</div>
							<div>
								<label className="text-sm font-medium text-gray-500">
									Método de Pagamento
								</label>
								<p className="text-base">
									{translatePaymentMethod(invoice.paymentMethod)}
								</p>
							</div>
						</CardContent>
					</Card>

					{/* Informações do Cliente */}
					<Card>
						<CardHeader>
							<CardTitle>Cliente</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div>
								<label className="text-sm font-medium text-gray-500">
									Nome
								</label>
								<p className="text-base font-medium">{invoice.customer.name}</p>
							</div>
							<div>
								<label className="text-sm font-medium text-gray-500">
									Email
								</label>
								<p className="text-base">{invoice.customer.email}</p>
							</div>
						</CardContent>
					</Card>

					{/* Informações da Assinatura */}
					{invoice.subscription && (
						<Card>
							<CardHeader>
								<CardTitle>Assinatura</CardTitle>
							</CardHeader>
							<CardContent className="space-y-4">
								<div>
									<label className="text-sm font-medium text-gray-500">
										ID
									</label>
									<p className="text-base font-mono text-sm">
										{invoice.subscription.id}
									</p>
								</div>
								<div>
									<label className="text-sm font-medium text-gray-500">
										Nome
									</label>
									<p className="text-base">
										{invoice.subscription.name || "Não disponível"}
									</p>
								</div>
							</CardContent>
						</Card>
					)}

					{/* Informações Técnicas */}
					<Card>
						<CardHeader>
							<CardTitle>Informações Técnicas</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							{invoice.gatewayReference && (
								<div>
									<label className="text-sm font-medium text-gray-500">
										Referência do Gateway
									</label>
									<p className="text-base font-mono text-sm">
										{invoice.gatewayReference}
									</p>
								</div>
							)}
							<div>
								<label className="text-sm font-medium text-gray-500">
									Criado em
								</label>
								<p className="text-base">
									{formatDateTime(invoice.created_at)}
								</p>
							</div>
							<div>
								<label className="text-sm font-medium text-gray-500">
									Atualizado em
								</label>
								<p className="text-base">
									{formatDateTime(invoice.updated_at)}
								</p>
							</div>
						</CardContent>
					</Card>
				</div>
			)}
		</div>
	);
}
