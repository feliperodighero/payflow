import React, { useState, useCallback, useEffect } from "react";
import { Subscription } from "../../types";
import { SubscriptionStatus, SubscriptionFrequency } from "../../types/enums";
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

// Interfaces para dados populados
interface PopulatedCustomer {
	id: string;
	name?: string;
	email?: string;
}

interface PopulatedOrganization {
	id: string;
	name?: string;
}

interface EditSubscriptionFormData {
	customerId: string;
	name: string;
	price: string;
	frequency: string;
	status: string;
	nextBillingDate: string;
}

interface SubscriptionDetailSheetProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	subscription: Subscription | null;
	customers: { id: string; name: string; email: string }[];
	onUpdate: (id: string, data: Partial<Subscription>) => void;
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

// Função para formatar moeda (tratamento seguro do price)
const formatCurrency = (value: number | string | undefined | null): string => {
	if (value === undefined || value === null) {
		return "R$ 0,00";
	}

	const numValue = typeof value === "string" ? parseFloat(value) : value;

	if (isNaN(numValue)) {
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
const getStatusColor = (status: string) => {
	switch (status) {
		case "active":
			return "bg-green-100 text-green-800 border-green-200";
		case "paused":
			return "bg-yellow-100 text-yellow-800 border-yellow-200";
		case "canceled":
			return "bg-red-100 text-red-800 border-red-200";
		case "inactive":
			return "bg-gray-100 text-gray-800 border-gray-200";
		default:
			return "bg-gray-100 text-gray-800 border-gray-200";
	}
};

// Função para traduzir status
const translateStatus = (status: string) => {
	switch (status) {
		case "active":
			return "Ativo";
		case "paused":
			return "Pausado";
		case "canceled":
			return "Cancelado";
		case "inactive":
			return "Inativo";
		default:
			return status;
	}
};

// Função para traduzir frequência
const translateFrequency = (frequency: string) => {
	switch (frequency) {
		case "monthly":
			return "Mensal";
		case "yearly":
			return "Anual";
		case "quarterly":
			return "Trimestral";
		default:
			return frequency;
	}
};

export function SubscriptionDetailSheet({
	open,
	onOpenChange,
	subscription,
	customers,
	onUpdate,
	onDelete,
	loading = false,
}: SubscriptionDetailSheetProps) {
	const [isEditing, setIsEditing] = useState(false);
	const [formData, setFormData] = useState<EditSubscriptionFormData>({
		customerId: "",
		name: "",
		price: "0",
		frequency: "monthly",
		status: "active",
		nextBillingDate: "",
	});
	const [errors, setErrors] = useState<Partial<EditSubscriptionFormData>>({});

	// Atualizar formData quando subscription mudar
	useEffect(() => {
		if (subscription) {
			// Tratamento seguro do price
			const safePrice = subscription.price ?? 0;

			setFormData({
				customerId:
					typeof subscription.customer === "string"
						? subscription.customer
						: subscription.customer?.id || "",
				name: subscription.name || "",
				price: safePrice.toString(),
				frequency: subscription.frequency || "monthly",
				status: subscription.status || "active",
				nextBillingDate: subscription.nextBillingDate
					? formatDateForInput(subscription.nextBillingDate)
					: "",
			});
		}
	}, [subscription]);

	// Função para validar o formulário
	const validateForm = useCallback((): boolean => {
		const newErrors: Partial<EditSubscriptionFormData> = {};

		if (!formData.name.trim()) {
			newErrors.name = "Nome é obrigatório";
		}

		if (!formData.customerId) {
			newErrors.customerId = "Cliente é obrigatório";
		}

		if (!formData.nextBillingDate) {
			newErrors.nextBillingDate = "Data da próxima cobrança é obrigatória";
		}

		if (!formData.price.trim() || parseFloat(formData.price) <= 0) {
			newErrors.price = "Preço deve ser maior que zero";
		}

		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	}, [formData]);

	// Função para lidar com mudanças nos inputs
	const handleInputChange = useCallback(
		(field: keyof EditSubscriptionFormData, value: string) => {
			setFormData((prev) => ({ ...prev, [field]: value }));
			setErrors((prev) => ({ ...prev, [field]: undefined }));
		},
		[]
	);

	// Função para submeter o formulário
	const handleUpdate = useCallback(() => {
		if (validateForm() && subscription) {
			const updateData = {
				name: formData.name,
				status: formData.status as SubscriptionStatus,
				price: parseFloat(formData.price),
				frequency: formData.frequency as SubscriptionFrequency,
				nextBillingDate: new Date(formData.nextBillingDate),
				customer: { id: formData.customerId },
			};

			onUpdate(subscription.id, updateData);
			setIsEditing(false);
		}
	}, [formData, validateForm, subscription, onUpdate]);

	// Função para cancelar edição
	const handleCancelEdit = useCallback(() => {
		setIsEditing(false);
		setErrors({});
		if (subscription) {
			const safePrice = subscription.price ?? 0;

			setFormData({
				customerId:
					typeof subscription.customer === "string"
						? subscription.customer
						: subscription.customer?.id || "",
				name: subscription.name || "",
				price: safePrice.toString(),
				frequency: subscription.frequency || "monthly",
				status: subscription.status || "active",
				nextBillingDate: subscription.nextBillingDate
					? formatDateForInput(subscription.nextBillingDate)
					: "",
			});
		}
	}, [subscription]);

	// Função para excluir assinatura
	const handleDelete = useCallback(() => {
		if (
			subscription &&
			window.confirm("Tem certeza que deseja excluir esta assinatura?")
		) {
			onDelete(subscription.id);
			onOpenChange(false);
		}
	}, [subscription, onDelete, onOpenChange]);

	if (!subscription) return null;

	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<SheetContent className="sm:max-w-[700px] overflow-y-auto">
				<SheetHeader className="mb-6">
					<SheetTitle>
						{isEditing
							? "Editar Assinatura"
							: `Assinatura #${subscription.id.slice(-8)}`}
					</SheetTitle>
				</SheetHeader>

				{isEditing ? (
					/* Modo de Edição */
					<div className="space-y-6">
						{/* Nome da Assinatura */}
						<div className="space-y-2">
							<Label htmlFor="name">Nome da Assinatura *</Label>
							<Input
								id="name"
								type="text"
								placeholder="Ex: Plano Premium"
								value={formData.name}
								onChange={(e) => handleInputChange("name", e.target.value)}
								className={errors.name ? "border-red-500" : ""}
								disabled={loading}
							/>
							{errors.name && (
								<p className="text-sm text-red-500">{errors.name}</p>
							)}
						</div>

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

						{/* Preço */}
						<div className="space-y-2">
							<Label htmlFor="price">Preço *</Label>
							<Input
								id="price"
								type="number"
								step="0.01"
								min="0"
								placeholder="0.00"
								value={formData.price}
								onChange={(e) => handleInputChange("price", e.target.value)}
								className={errors.price ? "border-red-500" : ""}
								disabled={loading}
							/>
							{errors.price && (
								<p className="text-sm text-red-500">{errors.price}</p>
							)}
						</div>

						{/* Frequência */}
						<div className="space-y-2">
							<Label htmlFor="frequency">Frequência</Label>
							<Select
								value={formData.frequency}
								onValueChange={(value) => handleInputChange("frequency", value)}
								disabled={loading}
							>
								<SelectTrigger>
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="monthly">Mensal</SelectItem>
									<SelectItem value="yearly">Anual</SelectItem>
									<SelectItem value="quarterly">Trimestral</SelectItem>
								</SelectContent>
							</Select>
						</div>

						{/* Status */}
						<div className="space-y-2">
							<Label htmlFor="status">Status</Label>
							<Select
								value={formData.status}
								onValueChange={(value) => handleInputChange("status", value)}
								disabled={loading}
							>
								<SelectTrigger>
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="active">Ativo</SelectItem>
									<SelectItem value="paused">Pausado</SelectItem>
									<SelectItem value="canceled">Cancelado</SelectItem>
									<SelectItem value="inactive">Inativo</SelectItem>
								</SelectContent>
							</Select>
						</div>

						{/* Data da Próxima Cobrança */}
						<div className="space-y-2">
							<Label htmlFor="nextBillingDate">Próxima Cobrança *</Label>
							<Input
								id="nextBillingDate"
								type="date"
								value={formData.nextBillingDate}
								onChange={(e) =>
									handleInputChange("nextBillingDate", e.target.value)
								}
								className={errors.nextBillingDate ? "border-red-500" : ""}
								disabled={loading}
							/>
							{errors.nextBillingDate && (
								<p className="text-sm text-red-500">{errors.nextBillingDate}</p>
							)}
						</div>
					</div>
				) : (
					/* Modo de Visualização */
					<div className="space-y-6">
						{/* Informações Básicas */}
						<div className="space-y-4">
							<h3 className="text-lg font-semibold">Informações Básicas</h3>

							<div className="space-y-2">
								<Label>Nome</Label>
								<p className="text-base font-medium p-3 bg-gray-50 rounded-md">
									{subscription.name || "Não informado"}
								</p>
							</div>

							<div className="space-y-2">
								<Label>Preço</Label>
								<p className="text-lg font-medium p-3 bg-gray-50 rounded-md">
									{formatCurrency(subscription.price)}
								</p>
							</div>

							<div className="space-y-2">
								<Label>Status</Label>
								<div className="p-3 bg-gray-50 rounded-md">
									<Badge className={getStatusColor(subscription.status)}>
										{translateStatus(subscription.status)}
									</Badge>
								</div>
							</div>

							<div className="space-y-2">
								<Label>Frequência</Label>
								<p className="text-sm p-3 bg-gray-50 rounded-md">
									{translateFrequency(subscription.frequency)}
								</p>
							</div>

							<div className="space-y-2">
								<Label>Próxima Cobrança</Label>
								<p className="text-sm p-3 bg-gray-50 rounded-md">
									{subscription.nextBillingDate
										? formatDate(subscription.nextBillingDate)
										: "Não definida"}
								</p>
							</div>
						</div>

						{/* Informações do Cliente */}
						<div className="space-y-4">
							<h3 className="text-lg font-semibold">Cliente</h3>

							<div className="space-y-2">
								<Label>Nome</Label>
								<p className="text-sm p-3 bg-gray-50 rounded-md">
									{typeof subscription.customer === "string"
										? "Cliente não encontrado"
										: (subscription.customer as PopulatedCustomer)?.name ||
										  "Nome não disponível"}
								</p>
							</div>

							<div className="space-y-2">
								<Label>Email</Label>
								<p className="text-sm p-3 bg-gray-50 rounded-md">
									{typeof subscription.customer === "string"
										? "Email não disponível"
										: (subscription.customer as PopulatedCustomer)?.email ||
										  "Email não disponível"}
								</p>
							</div>
						</div>

						{/* Informações Técnicas */}
						<div className="space-y-4">
							<h3 className="text-lg font-semibold">Informações Técnicas</h3>

							<div className="grid grid-cols-2 gap-4">
								<div className="space-y-2">
									<Label>ID</Label>
									<p className="text-xs font-mono p-3 bg-gray-50 rounded-md">
										{subscription.id}
									</p>
								</div>
								<div className="space-y-2">
									<Label>Criado em</Label>
									<p className="text-sm p-3 bg-gray-50 rounded-md">
										{formatDateTime(subscription.created_at)}
									</p>
								</div>
							</div>

							<div className="space-y-2">
								<Label>Atualizado em</Label>
								<p className="text-sm p-3 bg-gray-50 rounded-md">
									{formatDateTime(subscription.updated_at)}
								</p>
							</div>

							<div className="space-y-2">
								<Label>Organização</Label>
								<p className="text-xs font-mono p-3 bg-gray-50 rounded-md">
									{typeof subscription.organization === "string"
										? subscription.organization
										: (subscription.organization as PopulatedOrganization)
												?.id || "Não disponível"}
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
								Editar Assinatura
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
