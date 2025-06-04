import React, { useState, useCallback, useEffect } from "react";
import useCustomers from "../../hooks/useCustomers";

// Tipos para o formulário
type InvoiceStatus = "paid" | "pending" | "canceled" | "overdue";
type PaymentMethod = "boleto" | "pix" | "cartão";

interface CreateInvoiceFormData {
	customerId: string;
	subscriptionId?: string;
	amount: string;
	currency: string;
	dueDate: string;
	status: InvoiceStatus;
	paymentMethod: PaymentMethod;
	description?: string;
	gatewayReference?: string;
	externalInvoiceId?: string;
}

// Interface para o DTO que será enviado ao backend
interface CreateInvoiceDTO {
	customer: { id: string };
	subscription?: { id: string };
	amount: number;
	currency: string;
	dueDate: Date;
	status: string;
	paymentMethod: string;
	description?: string;
	gatewayReference?: string;
	externalInvoiceId?: string;
}

interface CreateInvoiceSheetProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onSubmit: (data: CreateInvoiceDTO) => void;
	loading?: boolean;
}

const initialFormData: CreateInvoiceFormData = {
	customerId: "",
	subscriptionId: "",
	amount: "",
	currency: "BRL",
	dueDate: "",
	status: "pending",
	paymentMethod: "boleto",
	description: "",
	gatewayReference: "",
	externalInvoiceId: "",
};

export function CreateInvoiceSheet({
	open,
	onOpenChange,
	onSubmit,
	loading = false,
}: CreateInvoiceSheetProps) {
	const [formData, setFormData] =
		useState<CreateInvoiceFormData>(initialFormData);
	const [errors, setErrors] = useState<Partial<CreateInvoiceFormData>>({});

	// Hook para buscar clientes
	const { customers, fetchCustomers } = useCustomers();

	// Buscar clientes quando o modal abrir
	useEffect(() => {
		if (open) {
			fetchCustomers().catch(console.error);
		}
	}, [open, fetchCustomers]);

	// Função para validar o formulário
	const validateForm = useCallback((): boolean => {
		const newErrors: Partial<CreateInvoiceFormData> = {};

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

		if (!formData.currency.trim()) {
			newErrors.currency = "Moeda é obrigatória";
		}

		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	}, [formData]);

	// Função para lidar com mudanças nos inputs
	const handleInputChange = useCallback(
		(field: keyof CreateInvoiceFormData, value: string) => {
			setFormData((prev) => ({ ...prev, [field]: value }));
			// Limpar erro do campo quando o usuário começar a digitar
			setErrors((prev) => ({ ...prev, [field]: undefined }));
		},
		[]
	);

	// Função para submeter o formulário
	const handleSubmit = useCallback(
		(e: React.FormEvent) => {
			e.preventDefault();
			if (validateForm()) {
				// Transformar dados do formulário para o DTO do backend
				const invoiceDTO: CreateInvoiceDTO = {
					customer: { id: formData.customerId },
					subscription: formData.subscriptionId
						? { id: formData.subscriptionId }
						: undefined,
					amount: parseFloat(formData.amount),
					currency: formData.currency,
					dueDate: new Date(formData.dueDate),
					status: formData.status,
					paymentMethod: formData.paymentMethod,
					description: formData.description || undefined,
					gatewayReference: formData.gatewayReference || undefined,
					externalInvoiceId: formData.externalInvoiceId || undefined,
				};

				onSubmit(invoiceDTO);
			}
		},
		[formData, validateForm, onSubmit]
	);

	// Função para resetar o formulário
	const resetForm = useCallback(() => {
		setFormData(initialFormData);
		setErrors({});
	}, []);

	// Resetar formulário quando o sheet fechar
	const handleOpenChange = useCallback(
		(newOpen: boolean) => {
			if (!newOpen) {
				resetForm();
			}
			onOpenChange(newOpen);
		},
		[onOpenChange, resetForm]
	);

	// Se não estiver aberto, não renderizar nada
	if (!open) return null;

	return (
		<div className="fixed inset-0 z-50 flex">
			{/* Backdrop */}
			<div
				className="fixed inset-0 bg-black/50"
				onClick={() => handleOpenChange(false)}
			/>

			{/* Modal Content */}
			<div className="fixed right-0 top-0 h-full w-[500px] bg-white shadow-lg z-50 overflow-y-auto">
				{/* Header */}
				<div className="border-b p-6">
					<div className="flex items-center justify-between">
						<div>
							<h2 className="text-lg font-semibold">Criar Nova Fatura</h2>
							<p className="text-sm text-gray-600 mt-1">
								Preencha as informações abaixo para criar uma nova fatura.
							</p>
						</div>
						<button
							onClick={() => handleOpenChange(false)}
							className="text-gray-400 hover:text-gray-600"
							type="button"
						>
							<svg
								className="w-6 h-6"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M6 18L18 6M6 6l12 12"
								/>
							</svg>
						</button>
					</div>
				</div>

				{/* Form */}
				<form onSubmit={handleSubmit} className="p-6 space-y-6">
					{/* Cliente */}
					<div className="space-y-2">
						<label className="text-sm font-medium text-gray-700">
							Cliente *
						</label>
						<select
							value={formData.customerId}
							onChange={(e) => handleInputChange("customerId", e.target.value)}
							className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
								errors.customerId ? "border-red-500" : "border-gray-300"
							}`}
							disabled={loading}
						>
							<option value="">Selecione um cliente</option>
							{customers.map((customer) => (
								<option key={customer.id} value={customer.id}>
									{customer.name} ({customer.email})
								</option>
							))}
						</select>
						{errors.customerId && (
							<p className="text-sm text-red-500">{errors.customerId}</p>
						)}
					</div>

					{/* Assinatura (Opcional) */}
					<div className="space-y-2">
						<label className="text-sm font-medium text-gray-700">
							Assinatura (Opcional)
						</label>
						<input
							type="text"
							placeholder="ID da assinatura"
							value={formData.subscriptionId}
							onChange={(e) =>
								handleInputChange("subscriptionId", e.target.value)
							}
							className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
							disabled={loading}
						/>
					</div>

					{/* Valor e Moeda */}
					<div className="grid grid-cols-2 gap-4">
						<div className="space-y-2">
							<label className="text-sm font-medium text-gray-700">
								Valor *
							</label>
							<input
								type="number"
								step="0.01"
								min="0"
								placeholder="0.00"
								value={formData.amount}
								onChange={(e) => handleInputChange("amount", e.target.value)}
								className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
									errors.amount ? "border-red-500" : "border-gray-300"
								}`}
								disabled={loading}
							/>
							{errors.amount && (
								<p className="text-sm text-red-500">{errors.amount}</p>
							)}
						</div>

						<div className="space-y-2">
							<label className="text-sm font-medium text-gray-700">
								Moeda *
							</label>
							<select
								value={formData.currency}
								onChange={(e) => handleInputChange("currency", e.target.value)}
								className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
									errors.currency ? "border-red-500" : "border-gray-300"
								}`}
								disabled={loading}
							>
								<option value="BRL">BRL - Real</option>
								<option value="USD">USD - Dólar</option>
								<option value="EUR">EUR - Euro</option>
							</select>
							{errors.currency && (
								<p className="text-sm text-red-500">{errors.currency}</p>
							)}
						</div>
					</div>

					{/* Data de Vencimento */}
					<div className="space-y-2">
						<label className="text-sm font-medium text-gray-700">
							Data de Vencimento *
						</label>
						<input
							type="date"
							value={formData.dueDate}
							onChange={(e) => handleInputChange("dueDate", e.target.value)}
							className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
								errors.dueDate ? "border-red-500" : "border-gray-300"
							}`}
							disabled={loading}
						/>
						{errors.dueDate && (
							<p className="text-sm text-red-500">{errors.dueDate}</p>
						)}
					</div>

					{/* Status */}
					<div className="space-y-2">
						<label className="text-sm font-medium text-gray-700">Status</label>
						<select
							value={formData.status}
							onChange={(e) =>
								handleInputChange("status", e.target.value as InvoiceStatus)
							}
							className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
							disabled={loading}
						>
							<option value="pending">Pendente</option>
							<option value="paid">Pago</option>
							<option value="overdue">Vencido</option>
							<option value="canceled">Cancelado</option>
						</select>
					</div>

					{/* Forma de Pagamento */}
					<div className="space-y-2">
						<label className="text-sm font-medium text-gray-700">
							Forma de Pagamento
						</label>
						<select
							value={formData.paymentMethod}
							onChange={(e) =>
								handleInputChange(
									"paymentMethod",
									e.target.value as PaymentMethod
								)
							}
							className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
							disabled={loading}
						>
							<option value="boleto">Boleto Bancário</option>
							<option value="pix">PIX</option>
							<option value="cartão">Cartão de Crédito</option>
						</select>
					</div>

					{/* Descrição */}
					<div className="space-y-2">
						<label className="text-sm font-medium text-gray-700">
							Descrição
						</label>
						<textarea
							placeholder="Descrição da fatura..."
							value={formData.description}
							onChange={(e) => handleInputChange("description", e.target.value)}
							rows={3}
							className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
							disabled={loading}
						/>
					</div>

					{/* Gateway Reference */}
					<div className="space-y-2">
						<label className="text-sm font-medium text-gray-700">
							Referência do Gateway
						</label>
						<input
							type="text"
							placeholder="Referência externa do gateway de pagamento"
							value={formData.gatewayReference}
							onChange={(e) =>
								handleInputChange("gatewayReference", e.target.value)
							}
							className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
							disabled={loading}
						/>
					</div>

					{/* External Invoice ID */}
					<div className="space-y-2">
						<label className="text-sm font-medium text-gray-700">
							ID Externo da Fatura
						</label>
						<input
							type="text"
							placeholder="ID da fatura no sistema externo"
							value={formData.externalInvoiceId}
							onChange={(e) =>
								handleInputChange("externalInvoiceId", e.target.value)
							}
							className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
							disabled={loading}
						/>
					</div>

					{/* Footer */}
					<div className="border-t pt-6 flex justify-end gap-3">
						<button
							type="button"
							onClick={() => handleOpenChange(false)}
							disabled={loading}
							className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-50"
						>
							Cancelar
						</button>
						<button
							type="submit"
							disabled={loading}
							className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
						>
							{loading ? "Criando..." : "Criar Fatura"}
						</button>
					</div>
				</form>
			</div>
		</div>
	);
}

export default CreateInvoiceSheet;
