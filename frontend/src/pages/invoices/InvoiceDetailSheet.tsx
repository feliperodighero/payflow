import React, { useState, useCallback, useEffect } from "react";
import { Invoice } from "../../types";
import { InvoiceStatus, PaymentMethodType } from "../../types/enums";
import {
	Sheet,
	SheetContent,
	SheetHeader,
	SheetTitle,
} from "../../components/ui/sheet";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "../../components/ui/select";
import { Badge } from "../../components/ui/badge";
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from "../../components/ui/card";

// Interfaces para dados populados
interface PopulatedCustomer {
	id: string;
	name?: string;
	email?: string;
}

interface PopulatedSubscription {
	id: string;
	name?: string;
}

interface EditInvoiceFormData {
	customerId: string;
	subscriptionId?: string;
	amount: string;
	dueDate: string;
	status: InvoiceStatus;
	paymentMethod: PaymentMethodType;
	gatewayReference?: string;
}

interface InvoiceDetailSheetProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	invoice: Invoice | null;
	customers: any[];
	onUpdate: (id: string, data: any) => void;
	onDelete: (id: string) => void;
	loading?: boolean;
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
const formatCurrency = (value: number | string): string => {
	const numValue = typeof value === "string" ? parseFloat(value) : value;

	if (isNaN(numValue) || numValue === null || numValue === undefined) {
		return "⚠️ Valor inválido";
	}

	return `R$ ${numValue.toFixed(2).replace(".", ",")}`;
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

export function InvoiceDetailSheet({
	open,
	onOpenChange,
	invoice,
	customers,
	onUpdate,
	onDelete,
	loading = false,
}: InvoiceDetailSheetProps) {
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

	// Atualizar formData quando invoice mudar
	useEffect(() => {
		if (invoice) {
			setFormData({
				customerId: (invoice.customer as PopulatedCustomer).id,
				subscriptionId: invoice.subscription?.id || "",
				amount: invoice.amount.toString(),
				dueDate: formatDateForInput(invoice.dueDate),
				status: invoice.status as InvoiceStatus,
				paymentMethod: invoice.paymentMethod as PaymentMethodType,
				gatewayReference: invoice.gatewayReference || "",
			});
		}
	}, [invoice]);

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
			setErrors((prev) => ({ ...prev, [field]: undefined }));
		},
		[]
	);

	// Função para submeter o formulário
	const handleUpdate = useCallback(() => {
		if (validateForm() && invoice) {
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

			onUpdate(invoice.id, updateData);
			setIsEditing(false);
		}
	}, [formData, validateForm, invoice, onUpdate]);

	// Função para cancelar edição
	const handleCancelEdit = useCallback(() => {
		setIsEditing(false);
		setErrors({});
		if (invoice) {
			setFormData({
				customerId: (invoice.customer as PopulatedCustomer).id,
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
	const handleDelete = useCallback(() => {
		if (
			invoice &&
			window.confirm("Tem certeza que deseja excluir esta fatura?")
		) {
			onDelete(invoice.id);
			onOpenChange(false);
		}
	}, [invoice, onDelete, onOpenChange]);

	if (!invoice) return null;

	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<SheetContent className="sm:max-w-[700px] overflow-y-auto">
				<SheetHeader className="mb-6">
					<SheetTitle>
						{isEditing ? "Editar Fatura" : `Fatura #${invoice.id.slice(-8)}`}
					</SheetTitle>
				</SheetHeader>

				{isEditing ? (
					/* Modo de Edição */
					<div className="space-y-6">
						{/* Cliente */}
						<div className="space-y-2">
							<Label htmlFor="customer">Cliente *</Label>
							<Select
								value={formData.customerId}
								onValueChange={(value) =>
									handleInputChange("customerId", value)
								}
								disabled={loading}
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
								disabled={loading}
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
								disabled={loading}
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
								disabled={loading}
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
								disabled={loading}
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
									handleInputChange("paymentMethod", value as PaymentMethodType)
								}
								disabled={loading}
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
								disabled={loading}
							/>
						</div>
					</div>
				) : (
					/* Modo de Visualização */
					<div className="space-y-6">
						{/* Informações Básicas */}
						<div className="space-y-4">
							<h3 className="text-lg font-semibold">Informações Básicas</h3>

							<div className="space-y-2">
								<Label>Valor</Label>
								<p className="text-lg font-medium p-3 bg-gray-50 rounded-md">
									{formatCurrency(invoice.amount)}
								</p>
							</div>

							<div className="space-y-2">
								<Label>Status</Label>
								<div className="p-3 bg-gray-50 rounded-md">
									<Badge className={getStatusColor(invoice.status)}>
										{translateStatus(invoice.status)}
									</Badge>
								</div>
							</div>

							<div className="space-y-2">
								<Label>Data de Vencimento</Label>
								<p className="text-sm p-3 bg-gray-50 rounded-md">
									{formatDate(invoice.dueDate)}
								</p>
							</div>

							<div className="space-y-2">
								<Label>Método de Pagamento</Label>
								<p className="text-sm p-3 bg-gray-50 rounded-md">
									{translatePaymentMethod(invoice.paymentMethod)}
								</p>
							</div>
						</div>

						{/* Informações do Cliente */}
						<div className="space-y-4">
							<h3 className="text-lg font-semibold">Cliente</h3>

							<div className="space-y-2">
								<Label>Nome</Label>
								<p className="text-sm p-3 bg-gray-50 rounded-md">
									{(invoice.customer as PopulatedCustomer)?.name ||
										"Não disponível"}
								</p>
							</div>

							<div className="space-y-2">
								<Label>Email</Label>
								<p className="text-sm p-3 bg-gray-50 rounded-md">
									{(invoice.customer as PopulatedCustomer)?.email ||
										"Não disponível"}
								</p>
							</div>
						</div>

						{/* Informações da Assinatura */}
						{invoice.subscription && (
							<div className="space-y-4">
								<h3 className="text-lg font-semibold">Assinatura</h3>

								<div className="space-y-2">
									<Label>ID</Label>
									<p className="text-xs font-mono p-3 bg-gray-50 rounded-md">
										{invoice.subscription.id}
									</p>
								</div>

								<div className="space-y-2">
									<Label>Nome</Label>
									<p className="text-sm p-3 bg-gray-50 rounded-md">
										{(invoice.subscription as PopulatedSubscription)?.name ||
											"Não disponível"}
									</p>
								</div>
							</div>
						)}

						{/* Informações Técnicas */}
						<div className="space-y-4">
							<h3 className="text-lg font-semibold">Informações Técnicas</h3>

							{invoice.gatewayReference && (
								<div className="space-y-2">
									<Label>Referência do Gateway</Label>
									<p className="text-xs font-mono p-3 bg-gray-50 rounded-md">
										{invoice.gatewayReference}
									</p>
								</div>
							)}

							<div className="grid grid-cols-2 gap-4">
								<div className="space-y-2">
									<Label>ID</Label>
									<p className="text-xs font-mono p-3 bg-gray-50 rounded-md">
										{invoice.id}
									</p>
								</div>
								<div className="space-y-2">
									<Label>Criado em</Label>
									<p className="text-sm p-3 bg-gray-50 rounded-md">
										{formatDateTime(invoice.created_at)}
									</p>
								</div>
							</div>

							<div className="space-y-2">
								<Label>Atualizado em</Label>
								<p className="text-sm p-3 bg-gray-50 rounded-md">
									{formatDateTime(invoice.updated_at)}
								</p>
							</div>
						</div>
					</div>
				)}

				{/* Footer com botões */}
				<div className="border-t pt-6 flex justify-end gap-3 mt-6">
					{!isEditing ? (
						// Modo de Visualização
						<>
							<Button
								variant="outline"
								onClick={handleDelete}
								disabled={loading}
								className="border-red-300 text-red-700 hover:bg-red-50"
							>
								Excluir
							</Button>
							<Button
								onClick={() => setIsEditing(true)}
								disabled={loading}
								className="bg-blue-600 text-white hover:bg-blue-700"
							>
								Editar Fatura
							</Button>
						</>
					) : (
						// Modo de Edição
						<>
							<Button
								variant="outline"
								onClick={handleCancelEdit}
								disabled={loading}
								className="border-gray-300 text-gray-700 hover:bg-gray-50"
							>
								Cancelar
							</Button>
							<Button
								onClick={handleUpdate}
								disabled={loading}
								className="bg-blue-600 text-white hover:bg-blue-700"
							>
								{loading ? "Salvando..." : "Salvar Alterações"}
							</Button>
						</>
					)}
				</div>
			</SheetContent>
		</Sheet>
	);
}
