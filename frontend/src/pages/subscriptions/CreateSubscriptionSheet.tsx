import React, { useState, useCallback } from "react";

// Tipos para o formulário
type SubscriptionStatus = "active" | "canceled" | "overdue";
type PaymentMethod = "cartao" | "boleto" | "pix";

interface CreateSubscriptionFormData {
	customerId: string;
	productId: string;
	startDate: string;
	expiresAt: string;
	paymentMethod: PaymentMethod;
	status: SubscriptionStatus;
}

interface CreateSubscriptionSheetProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onSubmit: (data: CreateSubscriptionFormData) => void;
	loading?: boolean;
}

const initialFormData: CreateSubscriptionFormData = {
	customerId: "",
	productId: "",
	startDate: "",
	expiresAt: "",
	paymentMethod: "cartao",
	status: "active",
};

export function CreateSubscriptionSheet({
	open,
	onOpenChange,
	onSubmit,
	loading = false,
}: CreateSubscriptionSheetProps) {
	const [formData, setFormData] =
		useState<CreateSubscriptionFormData>(initialFormData);
	const [errors, setErrors] = useState<Partial<CreateSubscriptionFormData>>({});

	// Função para validar o formulário
	const validateForm = useCallback((): boolean => {
		const newErrors: Partial<CreateSubscriptionFormData> = {};

		if (!formData.customerId.trim()) {
			newErrors.customerId = "Cliente é obrigatório";
		}

		if (!formData.productId.trim()) {
			newErrors.productId = "Produto é obrigatório";
		}

		if (!formData.startDate.trim()) {
			newErrors.startDate = "Data de início é obrigatória";
		}

		if (!formData.expiresAt.trim()) {
			newErrors.expiresAt = "Data de expiração é obrigatória";
		}

		// Validar se a data de expiração é posterior à data de início
		if (formData.startDate && formData.expiresAt) {
			const startDate = new Date(formData.startDate);
			const expiresDate = new Date(formData.expiresAt);

			if (expiresDate <= startDate) {
				newErrors.expiresAt =
					"Data de expiração deve ser posterior à data de início";
			}
		}

		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	}, [formData]);

	// Função para lidar com mudanças nos inputs
	const handleInputChange = useCallback(
		(field: keyof CreateSubscriptionFormData, value: string) => {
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
				onSubmit(formData);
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
							<h2 className="text-lg font-semibold">Criar Nova Assinatura</h2>
							<p className="text-sm text-gray-600 mt-1">
								Preencha as informações abaixo para criar uma nova assinatura.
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
						<input
							type="text"
							placeholder="ID do cliente"
							value={formData.customerId}
							onChange={(e) => handleInputChange("customerId", e.target.value)}
							className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
								errors.customerId ? "border-red-500" : "border-gray-300"
							}`}
							disabled={loading}
						/>
						{errors.customerId && (
							<p className="text-sm text-red-500">{errors.customerId}</p>
						)}
					</div>

					{/* Produto */}
					<div className="space-y-2">
						<label className="text-sm font-medium text-gray-700">
							Produto *
						</label>
						<input
							type="text"
							placeholder="ID do produto"
							value={formData.productId}
							onChange={(e) => handleInputChange("productId", e.target.value)}
							className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
								errors.productId ? "border-red-500" : "border-gray-300"
							}`}
							disabled={loading}
						/>
						{errors.productId && (
							<p className="text-sm text-red-500">{errors.productId}</p>
						)}
					</div>

					{/* Datas */}
					<div className="grid grid-cols-2 gap-4">
						<div className="space-y-2">
							<label className="text-sm font-medium text-gray-700">
								Data de Início *
							</label>
							<input
								type="date"
								value={formData.startDate}
								onChange={(e) => handleInputChange("startDate", e.target.value)}
								className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
									errors.startDate ? "border-red-500" : "border-gray-300"
								}`}
								disabled={loading}
							/>
							{errors.startDate && (
								<p className="text-sm text-red-500">{errors.startDate}</p>
							)}
						</div>

						<div className="space-y-2">
							<label className="text-sm font-medium text-gray-700">
								Data de Expiração *
							</label>
							<input
								type="date"
								value={formData.expiresAt}
								onChange={(e) => handleInputChange("expiresAt", e.target.value)}
								className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
									errors.expiresAt ? "border-red-500" : "border-gray-300"
								}`}
								disabled={loading}
							/>
							{errors.expiresAt && (
								<p className="text-sm text-red-500">{errors.expiresAt}</p>
							)}
						</div>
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
							<option value="cartao">Cartão de Crédito</option>
							<option value="boleto">Boleto Bancário</option>
							<option value="pix">PIX</option>
						</select>
					</div>

					{/* Status */}
					<div className="space-y-2">
						<label className="text-sm font-medium text-gray-700">Status</label>
						<select
							value={formData.status}
							onChange={(e) =>
								handleInputChange(
									"status",
									e.target.value as SubscriptionStatus
								)
							}
							className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
							disabled={loading}
						>
							<option value="active">Ativo</option>
							<option value="canceled">Cancelado</option>
							<option value="overdue">Vencido</option>
						</select>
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
							{loading ? "Criando..." : "Criar Assinatura"}
						</button>
					</div>
				</form>
			</div>
		</div>
	);
}

export default CreateSubscriptionSheet;
