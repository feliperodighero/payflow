import React, { useState, useCallback } from "react";
import { usePlansContext } from "../../context/PlansContext";
import { CreatePlanDTO } from "../../services/planService";

// Tipos para o formulário - ajustando para coincidir com backend
type BillingCycle = "monthly" | "yearly" | "one-time";
type CurrencyType = "BRL" | "USD" | "EUR";
type PaymentMethod = "cartao" | "boleto" | "pix";

interface CreatePlanFormData {
	name: string;
	description: string;
	price: string;
	billingCycle: BillingCycle;
	currency: CurrencyType;
	paymentMethod: PaymentMethod;
	gateway: string;
}

interface CreatePlanSheetProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

const initialFormData: CreatePlanFormData = {
	name: "",
	description: "",
	price: "",
	billingCycle: "monthly",
	currency: "BRL",
	paymentMethod: "cartao",
	gateway: "stripe",
};

export function CreatePlanSheet({ open, onOpenChange }: CreatePlanSheetProps) {
	const [formData, setFormData] = useState<CreatePlanFormData>(initialFormData);
	const [errors, setErrors] = useState<Partial<CreatePlanFormData>>({});
	const [isSubmitting, setIsSubmitting] = useState(false);

	const { createPlan } = usePlansContext();

	// Função para validar o formulário
	const validateForm = useCallback((): boolean => {
		const newErrors: Partial<CreatePlanFormData> = {};

		if (!formData.name.trim()) {
			newErrors.name = "Nome é obrigatório";
		}

		if (!formData.price.trim()) {
			newErrors.price = "Preço é obrigatório";
		} else if (isNaN(Number(formData.price)) || Number(formData.price) <= 0) {
			newErrors.price = "Preço deve ser um número válido maior que 0";
		}

		if (!formData.gateway.trim()) {
			newErrors.gateway = "Gateway é obrigatório";
		}

		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	}, [formData]);

	// Função para lidar com mudanças nos inputs
	const handleInputChange = useCallback(
		(field: keyof CreatePlanFormData, value: string) => {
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

			if (!validateForm()) {
				return;
			}

			setIsSubmitting(true);

			try {
				// Preparar dados para o backend (sem organization e subscription, serão adicionados pelo backend)
				const planData: CreatePlanDTO = {
					name: formData.name,
					description: formData.description,
					price: Number(formData.price),
					currency: formData.currency,
					paymentMethod: formData.paymentMethod,
					billingCycle: formData.billingCycle,
					gateway: formData.gateway,
				};

				await createPlan(planData);
				onOpenChange(false);
			} catch (error) {
				console.error("Erro ao criar plano:", error);
				// Em caso de erro, poderíamos mostrar uma notificação aqui
			} finally {
				setIsSubmitting(false);
			}
		},
		[formData, validateForm, createPlan, onOpenChange]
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
							<h2 className="text-lg font-semibold">Criar Novo Plano</h2>
							<p className="text-sm text-gray-600 mt-1">
								Preencha as informações abaixo para criar um novo plano de
								produto.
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
					{/* Nome do Plano */}
					<div className="space-y-2">
						<label className="text-sm font-medium text-gray-700">
							Nome do Plano *
						</label>
						<input
							type="text"
							placeholder="Ex: Plano Premium"
							value={formData.name}
							onChange={(e) => handleInputChange("name", e.target.value)}
							className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
								errors.name ? "border-red-500" : "border-gray-300"
							}`}
							disabled={isSubmitting}
						/>
						{errors.name && (
							<p className="text-sm text-red-500">{errors.name}</p>
						)}
					</div>

					{/* Descrição */}
					<div className="space-y-2">
						<label className="text-sm font-medium text-gray-700">
							Descrição
						</label>
						<textarea
							placeholder="Descreva o que este plano oferece..."
							value={formData.description}
							onChange={(e) => handleInputChange("description", e.target.value)}
							rows={3}
							className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
							disabled={isSubmitting}
						/>
					</div>

					{/* Preço e Moeda */}
					<div className="grid grid-cols-2 gap-4">
						<div className="space-y-2">
							<label className="text-sm font-medium text-gray-700">
								Preço *
							</label>
							<input
								type="number"
								step="0.01"
								min="0"
								placeholder="0.00"
								value={formData.price}
								onChange={(e) => handleInputChange("price", e.target.value)}
								className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
									errors.price ? "border-red-500" : "border-gray-300"
								}`}
								disabled={isSubmitting}
							/>
							{errors.price && (
								<p className="text-sm text-red-500">{errors.price}</p>
							)}
						</div>

						<div className="space-y-2">
							<label className="text-sm font-medium text-gray-700">Moeda</label>
							<select
								value={formData.currency}
								onChange={(e) =>
									handleInputChange("currency", e.target.value as CurrencyType)
								}
								className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
								disabled={isSubmitting}
							>
								<option value="BRL">BRL - Real</option>
								<option value="USD">USD - Dólar</option>
								<option value="EUR">EUR - Euro</option>
							</select>
						</div>
					</div>

					{/* Ciclo de Cobrança */}
					<div className="space-y-2">
						<label className="text-sm font-medium text-gray-700">
							Ciclo de Cobrança
						</label>
						<select
							value={formData.billingCycle}
							onChange={(e) =>
								handleInputChange(
									"billingCycle",
									e.target.value as BillingCycle
								)
							}
							className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
							disabled={isSubmitting}
						>
							<option value="monthly">Mensal</option>
							<option value="yearly">Anual</option>
							<option value="one-time">Pagamento Único</option>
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
							disabled={isSubmitting}
						>
							<option value="cartao">Cartão de Crédito</option>
							<option value="boleto">Boleto Bancário</option>
							<option value="pix">PIX</option>
						</select>
					</div>

					{/* Gateway */}
					<div className="space-y-2">
						<label className="text-sm font-medium text-gray-700">
							Gateway de Pagamento *
						</label>
						<select
							value={formData.gateway}
							onChange={(e) => handleInputChange("gateway", e.target.value)}
							className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
								errors.gateway ? "border-red-500" : "border-gray-300"
							}`}
							disabled={isSubmitting}
						>
							<option value="stripe">Stripe</option>
							<option value="mercadopago">Mercado Pago</option>
							<option value="pagseguro">PagSeguro</option>
							<option value="asaas">Asaas</option>
						</select>
						{errors.gateway && (
							<p className="text-sm text-red-500">{errors.gateway}</p>
						)}
					</div>

					{/* Footer */}
					<div className="border-t pt-6 flex justify-end gap-3">
						<button
							type="button"
							onClick={() => handleOpenChange(false)}
							disabled={isSubmitting}
							className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-50"
						>
							Cancelar
						</button>
						<button
							type="submit"
							disabled={isSubmitting}
							className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
						>
							{isSubmitting ? "Criando..." : "Criar Plano"}
						</button>
					</div>
				</form>
			</div>
		</div>
	);
}

export default CreatePlanSheet;
