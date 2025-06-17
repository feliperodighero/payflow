import React, { useState, useCallback, useEffect } from "react";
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
import { useSubscriptions } from "../../hooks/useSubscriptions";
import { useCustomerContext } from "../../context/CustomerContext";
import { Subscription } from "../../types";

// Tipos para o formulário
interface EditSubscriptionFormData {
	customerId: string;
	name: string;
	price: string;
	frequency: string;
	status: string;
	nextBillingDate: string;
}

const initialFormData: EditSubscriptionFormData = {
	customerId: "",
	name: "",
	price: "0",
	frequency: "monthly",
	status: "active",
	nextBillingDate: "",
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

export function EditSubscriptionPage() {
	const { id } = useParams<{ id: string }>();
	const navigate = useNavigate();
	const [subscription, setSubscription] = useState<Subscription | null>(null);
	const [isEditing, setIsEditing] = useState(false);
	const [formData, setFormData] =
		useState<EditSubscriptionFormData>(initialFormData);
	const [errors, setErrors] = useState<Partial<EditSubscriptionFormData>>({});
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	const { updateSubscription, getSubscription, deleteSubscription } =
		useSubscriptions();
	const { customers, fetchCustomers } = useCustomerContext();

	// Carregar dados da subscription
	useEffect(() => {
		const loadSubscriptionData = async () => {
			if (!id) {
				setError("ID da assinatura não fornecido");
				setIsLoading(false);
				return;
			}

			try {
				setIsLoading(true);
				setError(null);
				const [subscriptionData] = await Promise.all([
					getSubscription(id),
					fetchCustomers(),
				]);

				setSubscription(subscriptionData);

				// Mapear dados da subscription para o formulário
				const mappedData: EditSubscriptionFormData = {
					customerId:
						typeof subscriptionData.customer === "string"
							? subscriptionData.customer
							: subscriptionData.customer.id,
					name: subscriptionData.name,
					price: subscriptionData.price.toString(),
					frequency: subscriptionData.frequency,
					status: subscriptionData.status,
					nextBillingDate: new Date(subscriptionData.nextBillingDate)
						.toISOString()
						.split("T")[0],
				};

				setFormData(mappedData);
			} catch (err) {
				console.error("❌ Erro ao carregar dados da assinatura:", err);
				setError(
					err instanceof Error ? err.message : "Erro ao carregar assinatura"
				);
			} finally {
				setIsLoading(false);
			}
		};

		loadSubscriptionData();
	}, [id, getSubscription, fetchCustomers]);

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
		(field: keyof EditSubscriptionFormData, value: string | number) => {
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

			if (!id || !subscription) {
				setError("ID da assinatura não encontrado");
				return;
			}

			if (!validateForm()) {
				return;
			}

			setIsSubmitting(true);

			try {
				// Preparar dados para o backend
				const updateData: Partial<Subscription> = {
					name: formData.name,
					status: formData.status as any,
					price: parseFloat(formData.price),
					frequency: formData.frequency as any,
					nextBillingDate: new Date(formData.nextBillingDate),
					customer: { id: formData.customerId },
				};

				const updatedSubscription = await updateSubscription(id, updateData);
				setSubscription(updatedSubscription);
				setIsEditing(false);
				setError(null);
			} catch (error) {
				console.error("❌ Erro ao atualizar assinatura:", error);
				setError(
					error instanceof Error
						? error.message
						: "Erro ao atualizar assinatura"
				);
			} finally {
				setIsSubmitting(false);
			}
		},
		[formData, validateForm, updateSubscription, id, subscription]
	);

	// Função para cancelar edição
	const handleCancelEdit = useCallback(() => {
		setIsEditing(false);
		setErrors({});
		// Resetar para dados originais
		if (subscription) {
			const mappedData: EditSubscriptionFormData = {
				customerId:
					typeof subscription.customer === "string"
						? subscription.customer
						: subscription.customer.id,
				name: subscription.name,
				price: subscription.price.toString(),
				frequency: subscription.frequency,
				status: subscription.status,
				nextBillingDate: new Date(subscription.nextBillingDate)
					.toISOString()
					.split("T")[0],
			};
			setFormData(mappedData);
		}
	}, [subscription]);

	// Função para excluir assinatura
	const handleDelete = useCallback(async () => {
		if (!subscription) return;

		if (window.confirm("Tem certeza que deseja excluir esta assinatura?")) {
			try {
				await deleteSubscription(subscription.id);
				navigate("/subscriptions");
			} catch (error) {
				console.error("❌ Erro ao excluir assinatura:", error);
				setError(
					error instanceof Error ? error.message : "Erro ao excluir assinatura"
				);
			}
		}
	}, [subscription, deleteSubscription, navigate]);

	// Estados de loading e erro
	if (isLoading) {
		return (
			<div className="flex-1 space-y-4 p-8 pt-6">
				<div className="flex items-center space-x-2">
					<Button
						variant="outline"
						size="icon"
						onClick={() => navigate("/subscriptions")}
					>
						<ArrowLeft className="h-4 w-4" />
					</Button>
					<h2 className="text-3xl font-bold tracking-tight">Carregando...</h2>
				</div>
				<div className="flex items-center justify-center h-64">
					<div className="text-center">
						<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
						<p className="mt-2 text-gray-600">
							Carregando dados da assinatura...
						</p>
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
						onClick={() => navigate("/subscriptions")}
					>
						<ArrowLeft className="h-4 w-4" />
					</Button>
					<h2 className="text-3xl font-bold tracking-tight">Erro</h2>
				</div>
				<Card>
					<CardContent className="pt-6">
						<div className="text-center">
							<h3 className="text-lg font-semibold mb-2">
								Erro ao carregar assinatura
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

	if (!subscription) {
		return (
			<div className="flex-1 space-y-4 p-8 pt-6">
				<div className="flex items-center space-x-2">
					<Button
						variant="outline"
						size="icon"
						onClick={() => navigate("/subscriptions")}
					>
						<ArrowLeft className="h-4 w-4" />
					</Button>
					<h2 className="text-3xl font-bold tracking-tight">
						Assinatura não encontrada
					</h2>
				</div>
				<Card>
					<CardContent className="pt-6">
						<div className="text-center">
							<h3 className="text-lg font-semibold mb-2">
								Assinatura não encontrada
							</h3>
							<p className="text-gray-600 mb-4">
								A assinatura solicitada não foi encontrada ou você não tem
								permissão para visualizá-la.
							</p>
							<Button onClick={() => navigate("/subscriptions")}>
								Voltar para assinaturas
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
						onClick={() => navigate("/subscriptions")}
					>
						<ArrowLeft className="h-4 w-4" />
					</Button>
					<div>
						<h2 className="text-3xl font-bold tracking-tight">
							{isEditing
								? "Editar Assinatura"
								: `Assinatura #${subscription.id.slice(-8)}`}
						</h2>
						<p className="text-gray-600">
							{isEditing
								? "Atualize as informações da assinatura"
								: "Detalhes completos da assinatura"}
						</p>
					</div>
				</div>

				{/* Botões de ação - apenas no modo visualização */}
				{!isEditing && (
					<div className="flex items-center space-x-2">
						<Button
							variant="outline"
							onClick={() => setIsEditing(true)}
							disabled={isSubmitting}
						>
							<Edit className="h-4 w-4 mr-2" />
							Editar
						</Button>
						<Button
							variant="outline"
							onClick={handleDelete}
							disabled={isSubmitting}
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
						<CardTitle>Informações da Assinatura</CardTitle>
					</CardHeader>
					<CardContent>
						<form onSubmit={handleSubmit} className="space-y-6">
							{/* Nome da Assinatura */}
							<div className="space-y-2">
								<label className="text-sm font-medium text-gray-700">
									Nome da Assinatura *
								</label>
								<input
									type="text"
									value={formData.name}
									onChange={(e) => handleInputChange("name", e.target.value)}
									className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
										errors.name ? "border-red-500" : "border-gray-300"
									}`}
									placeholder="Ex: Plano Premium"
									disabled={isSubmitting}
								/>
								{errors.name && (
									<p className="text-sm text-red-500">{errors.name}</p>
								)}
							</div>

							{/* Cliente */}
							<div className="space-y-2">
								<label className="text-sm font-medium text-gray-700">
									Cliente *
								</label>
								<select
									value={formData.customerId}
									onChange={(e) =>
										handleInputChange("customerId", e.target.value)
									}
									className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
										errors.customerId ? "border-red-500" : "border-gray-300"
									}`}
									disabled={isSubmitting}
								>
									<option value="">Selecione um cliente</option>
									{customers.map((customer) => (
										<option key={customer.id} value={customer.id}>
											{customer.name} - {customer.email}
										</option>
									))}
								</select>
								{errors.customerId && (
									<p className="text-sm text-red-500">{errors.customerId}</p>
								)}
							</div>

							{/* Preço e Frequência */}
							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								<div className="space-y-2">
									<label className="text-sm font-medium text-gray-700">
										Preço *
									</label>
									<input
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
										className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
											errors.price ? "border-red-500" : "border-gray-300"
										}`}
										placeholder="0.00"
										disabled={isSubmitting}
									/>
									{errors.price && (
										<p className="text-sm text-red-500">{errors.price}</p>
									)}
								</div>

								<div className="space-y-2">
									<label className="text-sm font-medium text-gray-700">
										Frequência
									</label>
									<select
										value={formData.frequency}
										onChange={(e) =>
											handleInputChange("frequency", e.target.value)
										}
										className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
										disabled={isSubmitting}
									>
										<option value="monthly">Mensal</option>
										<option value="yearly">Anual</option>
										<option value="quarterly">Trimestral</option>
									</select>
								</div>
							</div>

							{/* Status e Data */}
							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								<div className="space-y-2">
									<label className="text-sm font-medium text-gray-700">
										Status
									</label>
									<select
										value={formData.status}
										onChange={(e) =>
											handleInputChange("status", e.target.value)
										}
										className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
										disabled={isSubmitting}
									>
										<option value="active">Ativo</option>
										<option value="paused">Pausado</option>
										<option value="canceled">Cancelado</option>
										<option value="inactive">Inativo</option>
									</select>
								</div>

								<div className="space-y-2">
									<label className="text-sm font-medium text-gray-700">
										Próxima Cobrança *
									</label>
									<input
										type="date"
										value={formData.nextBillingDate}
										onChange={(e) =>
											handleInputChange("nextBillingDate", e.target.value)
										}
										className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
											errors.nextBillingDate
												? "border-red-500"
												: "border-gray-300"
										}`}
										disabled={isSubmitting}
									/>
									{errors.nextBillingDate && (
										<p className="text-sm text-red-500">
											{errors.nextBillingDate}
										</p>
									)}
								</div>
							</div>

							{/* Footer */}
							<div className="border-t pt-6 flex justify-end gap-3">
								<Button
									type="button"
									variant="outline"
									onClick={handleCancelEdit}
									disabled={isSubmitting}
								>
									Cancelar
								</Button>
								<Button
									type="submit"
									disabled={isSubmitting}
									className="bg-blue-600 hover:bg-blue-700"
								>
									<Save className="h-4 w-4 mr-2" />
									{isSubmitting ? "Salvando..." : "Salvar Alterações"}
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
									Nome
								</label>
								<p className="text-base font-medium">{subscription.name}</p>
							</div>
							<div>
								<label className="text-sm font-medium text-gray-500">
									Status
								</label>
								<div className="mt-1">
									<Badge className={getStatusColor(subscription.status)}>
										{translateStatus(subscription.status)}
									</Badge>
								</div>
							</div>
							<div>
								<label className="text-sm font-medium text-gray-500">
									Valor
								</label>
								<p className="text-base font-medium">
									{formatCurrency(subscription.price)}
								</p>
							</div>
							<div>
								<label className="text-sm font-medium text-gray-500">
									Frequência
								</label>
								<p className="text-base">
									{translateFrequency(subscription.frequency)}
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
								<p className="text-base font-medium">
									{typeof subscription.customer === "string"
										? "Cliente não encontrado"
										: subscription.customer?.name || "Nome não disponível"}
								</p>
							</div>
							{typeof subscription.customer !== "string" &&
								subscription.customer && (
									<div>
										<label className="text-sm font-medium text-gray-500">
											Email
										</label>
										<p className="text-base">
											{subscription.customer?.email || "Email não disponível"}
										</p>
									</div>
								)}
						</CardContent>
					</Card>

					{/* Datas Importantes */}
					<Card>
						<CardHeader>
							<CardTitle>Datas Importantes</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div>
								<label className="text-sm font-medium text-gray-500">
									Próxima Cobrança
								</label>
								<p className="text-base">
									{formatDate(subscription.nextBillingDate)}
								</p>
							</div>
							<div>
								<label className="text-sm font-medium text-gray-500">
									Criado em
								</label>
								<p className="text-base">
									{formatDateTime(subscription.created_at)}
								</p>
							</div>
							<div>
								<label className="text-sm font-medium text-gray-500">
									Atualizado em
								</label>
								<p className="text-base">
									{formatDateTime(subscription.updated_at)}
								</p>
							</div>
						</CardContent>
					</Card>

					{/* Informações da Organização */}
					<Card>
						<CardHeader>
							<CardTitle>Organização</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div>
								<label className="text-sm font-medium text-gray-500">
									Organização
								</label>
								<p className="text-base font-mono text-sm">
									{typeof subscription.organization === "string"
										? subscription.organization
										: subscription.organization?.id || "Não disponível"}
								</p>
							</div>
						</CardContent>
					</Card>
				</div>
			)}
		</div>
	);
}

export default EditSubscriptionPage;
