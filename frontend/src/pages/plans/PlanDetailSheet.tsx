import React, { useState, useCallback, useEffect } from "react";
import { Product } from "../../types";
import {
	Sheet,
	SheetContent,
	SheetHeader,
	SheetTitle,
} from "../../components/ui/sheet";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../@/components/ui/textarea";
import { Label } from "../../components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "../../components/ui/select";
// Removendo imports não usados - os botões agora serão texto simples no footer

// Tipos para o formulário
type BillingCycle = "monthly" | "yearly" | "one-time";
type CurrencyType = "BRL" | "USD" | "EUR";
type PaymentMethod = "cartao" | "boleto" | "pix";

interface PlanFormData {
	name: string;
	description: string;
	price: number;
	billingCycle: BillingCycle;
	currency: CurrencyType;
	paymentMethod: PaymentMethod;
	gateway: string;
}

interface PlanDetailSheetProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	plan: Product | null;
	onUpdate: (id: string, data: Partial<Product>) => void;
	onDelete: (id: string) => void;
	loading?: boolean;
}

// Função para formatar o ciclo de cobrança
const formatBillingCycle = (cycle: string): string => {
	const cycles: Record<string, string> = {
		monthly: "Mensal",
		yearly: "Anual",
		"one-time": "Único",
	};
	return cycles[cycle] || cycle;
};

// Função para formatar o método de pagamento
const formatPaymentMethod = (method: string): string => {
	const methods: Record<string, string> = {
		cartao: "Cartão",
		boleto: "Boleto",
		pix: "PIX",
	};
	return methods[method] || method;
};

// Função para formatar moeda
const formatCurrency = (value: number | string, currency: string): string => {
	// Garantir que value seja um número válido
	const numValue = typeof value === "string" ? parseFloat(value) : value;

	if (isNaN(numValue) || numValue === null || numValue === undefined) {
		return "⚠️ Valor inválido";
	}

	switch (currency) {
		case "BRL":
			return `R$ ${numValue.toFixed(2).replace(".", ",")}`;
		case "USD":
			return `$ ${numValue.toFixed(2)}`;
		case "EUR":
			return `€ ${numValue.toFixed(2).replace(".", ",")}`;
		default:
			return `${numValue}`;
	}
};

// Função para formatar data
const formatDate = (date: Date | string | undefined): string => {
	if (!date) return "Data não informada";
	try {
		return new Date(date).toLocaleDateString("pt-BR");
	} catch {
		return "Data inválida";
	}
};

export function PlanDetailSheet({
	open,
	onOpenChange,
	plan,
	onUpdate,
	onDelete,
	loading = false,
}: PlanDetailSheetProps) {
	const [isEditing, setIsEditing] = useState(false);
	const [formData, setFormData] = useState<PlanFormData>({
		name: "",
		description: "",
		price: 0,
		billingCycle: "monthly",
		currency: "BRL",
		paymentMethod: "cartao",
		gateway: "",
	});
	const [errors, setErrors] = useState<Record<string, string>>({});

	// Atualizar formData quando plan mudar
	useEffect(() => {
		if (plan) {
			setFormData({
				name: plan.name,
				description: plan.description || "",
				price:
					typeof plan.price === "string" ? parseFloat(plan.price) : plan.price,
				billingCycle: plan.billingCycle as BillingCycle,
				currency: plan.currency as CurrencyType,
				paymentMethod: plan.paymentMethod as PaymentMethod,
				gateway: plan.gateway,
			});
		}
	}, [plan]);

	// Função para validar o formulário
	const validateForm = useCallback((): boolean => {
		const newErrors: Record<string, string> = {};

		if (!formData.name.trim()) {
			newErrors.name = "Nome é obrigatório";
		} else if (formData.name.trim().length < 2) {
			newErrors.name = "Nome deve ter pelo menos 2 caracteres";
		}

		if (!formData.description.trim()) {
			newErrors.description = "Descrição é obrigatória";
		}

		if (!formData.price || formData.price <= 0) {
			newErrors.price = "Preço deve ser maior que zero";
		}

		if (!formData.billingCycle) {
			newErrors.billingCycle = "Ciclo de cobrança é obrigatório";
		}

		if (!formData.currency) {
			newErrors.currency = "Moeda é obrigatória";
		}

		if (!formData.paymentMethod) {
			newErrors.paymentMethod = "Método de pagamento é obrigatório";
		}

		if (!formData.gateway.trim()) {
			newErrors.gateway = "Gateway é obrigatório";
		}

		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	}, [formData]);

	// Função para lidar com mudanças nos inputs
	const handleInputChange = useCallback(
		(field: keyof PlanFormData, value: string | number) => {
			setFormData((prev) => ({ ...prev, [field]: value }));
			// Limpar erro do campo quando o usuário começar a digitar
			setErrors((prev) => {
				const newErrors = { ...prev };
				delete newErrors[field];
				return newErrors;
			});
		},
		[]
	);

	// Função para submeter o formulário de edição
	const handleUpdate = useCallback(() => {
		if (validateForm() && plan) {
			// Transformar dados do formulário para o formato do backend
			const updateData: Partial<Product> = {
				name: formData.name.trim(),
				description: formData.description.trim(),
				price: formData.price,
				billingCycle: formData.billingCycle,
				currency: formData.currency,
				paymentMethod: formData.paymentMethod,
				gateway: formData.gateway.trim(),
			};

			onUpdate(plan.id, updateData);
			setIsEditing(false);
		}
	}, [formData, validateForm, plan, onUpdate]);

	// Função para cancelar edição
	const handleCancelEdit = useCallback(() => {
		setIsEditing(false);
		setErrors({});
		// Resetar para dados originais
		if (plan) {
			setFormData({
				name: plan.name,
				description: plan.description || "",
				price:
					typeof plan.price === "string" ? parseFloat(plan.price) : plan.price,
				billingCycle: plan.billingCycle as BillingCycle,
				currency: plan.currency as CurrencyType,
				paymentMethod: plan.paymentMethod as PaymentMethod,
				gateway: plan.gateway,
			});
		}
	}, [plan]);

	// Função para excluir plano
	const handleDelete = useCallback(() => {
		if (plan && window.confirm("Tem certeza que deseja excluir este plano?")) {
			onDelete(plan.id);
			onOpenChange(false);
		}
	}, [plan, onDelete, onOpenChange]);

	if (!plan) return null;

	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<SheetContent className="sm:max-w-[600px] overflow-y-auto">
				<SheetHeader className="mb-6">
					<SheetTitle>
						{isEditing ? "Editar Plano" : "Detalhes do Plano"}
					</SheetTitle>
				</SheetHeader>

				<div className="space-y-6">
					{/* Informações básicas */}
					<div className="space-y-4">
						<h3 className="text-lg font-semibold">Informações Básicas</h3>

						<div className="space-y-2">
							<Label htmlFor="name">Nome do Plano</Label>
							{isEditing ? (
								<Input
									id="name"
									value={formData.name}
									onChange={(e) => handleInputChange("name", e.target.value)}
									placeholder="Digite o nome do plano"
									className={errors.name ? "border-red-500" : ""}
								/>
							) : (
								<p className="text-sm p-3 bg-gray-50 rounded-md">{plan.name}</p>
							)}
							{errors.name && (
								<p className="text-sm text-red-500">{errors.name}</p>
							)}
						</div>

						<div className="space-y-2">
							<Label htmlFor="description">Descrição</Label>
							{isEditing ? (
								<Textarea
									id="description"
									value={formData.description}
									onChange={(e) =>
										handleInputChange("description", e.target.value)
									}
									placeholder="Digite a descrição do plano"
									rows={3}
									className={errors.description ? "border-red-500" : ""}
								/>
							) : (
								<p className="text-sm p-3 bg-gray-50 rounded-md min-h-[80px]">
									{plan.description || "Sem descrição"}
								</p>
							)}
							{errors.description && (
								<p className="text-sm text-red-500">{errors.description}</p>
							)}
						</div>
					</div>

					{/* Configurações de preço */}
					<div className="space-y-4">
						<h3 className="text-lg font-semibold">Configurações de Preço</h3>

						<div className="grid grid-cols-2 gap-4">
							<div className="space-y-2">
								<Label htmlFor="price">Preço</Label>
								{isEditing ? (
									<Input
										id="price"
										type="number"
										step="0.01"
										min="0"
										value={formData.price}
										onChange={(e) =>
											handleInputChange(
												"price",
												parseFloat(e.target.value) || 0
											)
										}
										placeholder="0,00"
										className={errors.price ? "border-red-500" : ""}
									/>
								) : (
									<p className="text-sm p-3 bg-gray-50 rounded-md">
										{formatCurrency(plan.price, plan.currency)}
									</p>
								)}
								{errors.price && (
									<p className="text-sm text-red-500">{errors.price}</p>
								)}
							</div>

							<div className="space-y-2">
								<Label htmlFor="currency">Moeda</Label>
								{isEditing ? (
									<Select
										value={formData.currency}
										onValueChange={(value) =>
											handleInputChange("currency", value)
										}
									>
										<SelectTrigger
											className={errors.currency ? "border-red-500" : ""}
										>
											<SelectValue placeholder="Selecione a moeda" />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="BRL">BRL - Real Brasileiro</SelectItem>
											<SelectItem value="USD">USD - Dólar Americano</SelectItem>
											<SelectItem value="EUR">EUR - Euro</SelectItem>
										</SelectContent>
									</Select>
								) : (
									<p className="text-sm p-3 bg-gray-50 rounded-md">
										{plan.currency}
									</p>
								)}
								{errors.currency && (
									<p className="text-sm text-red-500">{errors.currency}</p>
								)}
							</div>
						</div>

						<div className="space-y-2">
							<Label htmlFor="billingCycle">Ciclo de Cobrança</Label>
							{isEditing ? (
								<Select
									value={formData.billingCycle}
									onValueChange={(value) =>
										handleInputChange("billingCycle", value)
									}
								>
									<SelectTrigger
										className={errors.billingCycle ? "border-red-500" : ""}
									>
										<SelectValue placeholder="Selecione o ciclo" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="monthly">Mensal</SelectItem>
										<SelectItem value="yearly">Anual</SelectItem>
										<SelectItem value="one-time">Único</SelectItem>
									</SelectContent>
								</Select>
							) : (
								<p className="text-sm p-3 bg-gray-50 rounded-md">
									{formatBillingCycle(plan.billingCycle)}
								</p>
							)}
							{errors.billingCycle && (
								<p className="text-sm text-red-500">{errors.billingCycle}</p>
							)}
						</div>
					</div>

					{/* Configurações de pagamento */}
					<div className="space-y-4">
						<h3 className="text-lg font-semibold">
							Configurações de Pagamento
						</h3>

						<div className="space-y-2">
							<Label htmlFor="paymentMethod">Método de Pagamento</Label>
							{isEditing ? (
								<Select
									value={formData.paymentMethod}
									onValueChange={(value) =>
										handleInputChange("paymentMethod", value)
									}
								>
									<SelectTrigger
										className={errors.paymentMethod ? "border-red-500" : ""}
									>
										<SelectValue placeholder="Selecione o método" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="cartao">Cartão</SelectItem>
										<SelectItem value="boleto">Boleto</SelectItem>
										<SelectItem value="pix">PIX</SelectItem>
									</SelectContent>
								</Select>
							) : (
								<p className="text-sm p-3 bg-gray-50 rounded-md">
									{formatPaymentMethod(plan.paymentMethod)}
								</p>
							)}
							{errors.paymentMethod && (
								<p className="text-sm text-red-500">{errors.paymentMethod}</p>
							)}
						</div>

						<div className="space-y-2">
							<Label htmlFor="gateway">Gateway</Label>
							{isEditing ? (
								<Input
									id="gateway"
									value={formData.gateway}
									onChange={(e) => handleInputChange("gateway", e.target.value)}
									placeholder="Digite o gateway de pagamento"
									className={errors.gateway ? "border-red-500" : ""}
								/>
							) : (
								<p className="text-sm p-3 bg-gray-50 rounded-md">
									{plan.gateway}
								</p>
							)}
							{errors.gateway && (
								<p className="text-sm text-red-500">{errors.gateway}</p>
							)}
						</div>
					</div>

					{/* Informações do sistema */}
					<div className="space-y-4">
						<h3 className="text-lg font-semibold">Informações do Sistema</h3>

						<div className="grid grid-cols-2 gap-4">
							<div className="space-y-2">
								<Label>ID</Label>
								<p className="text-sm p-3 bg-gray-50 rounded-md">{plan.id}</p>
							</div>
							<div className="space-y-2">
								<Label>Data de Criação</Label>
								<p className="text-sm p-3 bg-gray-50 rounded-md">
									{formatDate(plan.createdAt)}
								</p>
							</div>
						</div>

						<div className="space-y-2">
							<Label>Última Atualização</Label>
							<p className="text-sm p-3 bg-gray-50 rounded-md">
								{formatDate(plan.updatedAt)}
							</p>
						</div>
					</div>
				</div>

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
								Editar Plano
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
