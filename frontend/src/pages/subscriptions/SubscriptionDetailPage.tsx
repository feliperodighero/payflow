import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
	ArrowLeft,
	Edit,
	Trash,
	Play,
	Pause,
	Calendar,
	CreditCard,
	User,
	Package,
	Clock,
	DollarSign,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { useSubscriptions } from "../../hooks/useSubscriptions";
import { Subscription } from "../../types";
import { formatCurrency, formatDate } from "../../lib/formatters";

// Funções auxiliares para formatação
const formatDateTime = (date: Date): string => {
	return new Intl.DateTimeFormat("pt-BR", {
		day: "2-digit",
		month: "2-digit",
		year: "numeric",
		hour: "2-digit",
		minute: "2-digit",
	}).format(date);
};

const formatDateOnly = (date: Date): string => {
	return new Intl.DateTimeFormat("pt-BR", {
		day: "2-digit",
		month: "2-digit",
		year: "numeric",
	}).format(date);
};

const formatDateRelative = (date: Date): string => {
	const now = new Date();
	const diffTime = date.getTime() - now.getTime();
	const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

	if (diffDays === 0) return "Hoje";
	if (diffDays === 1) return "Amanhã";
	if (diffDays === -1) return "Ontem";
	if (diffDays > 0) return `Em ${diffDays} dias`;
	return `${Math.abs(diffDays)} dias atrás`;
};

// Tipos para melhor organização dos dados
interface SubscriptionDetailData {
	id: string;
	name: string;
	status: string;
	price: number;
	frequency: string;
	nextBillingDate: Date;
	customer: {
		id: string;
		name: string;
		email: string;
		phone?: string;
	};
	organization: {
		id: string;
		name: string;
	};
	createdAt: Date;
	updatedAt: Date;
	invoices?: unknown[];
}

// Função para mapear dados da subscription
const mapSubscriptionData = (
	subscription: Subscription
): SubscriptionDetailData => {
	return {
		id: subscription.id,
		name: subscription.name,
		status: subscription.status,
		price: subscription.price,
		frequency: subscription.frequency,
		nextBillingDate: subscription.nextBillingDate,
		customer: {
			id:
				typeof subscription.customer === "string"
					? subscription.customer
					: subscription.customer.id,
			name:
				typeof subscription.customer === "object" &&
				subscription.customer &&
				"name" in subscription.customer
					? (subscription.customer as { name: string }).name
					: "Cliente",
			email:
				typeof subscription.customer === "object" &&
				subscription.customer &&
				"email" in subscription.customer
					? (subscription.customer as { email: string }).email
					: "email@exemplo.com",
			phone:
				typeof subscription.customer === "object" &&
				subscription.customer &&
				"phone" in subscription.customer
					? (subscription.customer as { phone?: string }).phone
					: undefined,
		},
		organization: {
			id:
				typeof subscription.organization === "string"
					? subscription.organization
					: subscription.organization.id,
			name:
				typeof subscription.organization === "object" &&
				subscription.organization &&
				"name" in subscription.organization
					? (subscription.organization as { name: string }).name
					: "Organização",
		},
		createdAt: subscription.created_at,
		updatedAt: subscription.updated_at,
		invoices: subscription.invoices || [],
	};
};

// Função para obter cor do status
const getStatusColor = (status: string): string => {
	switch (status.toLowerCase()) {
		case "active":
			return "bg-green-100 text-green-800 border-green-200";
		case "canceled":
		case "cancelled":
			return "bg-red-100 text-red-800 border-red-200";
		case "paused":
			return "bg-yellow-100 text-yellow-800 border-yellow-200";
		case "inactive":
			return "bg-gray-100 text-gray-800 border-gray-200";
		default:
			return "bg-blue-100 text-blue-800 border-blue-200";
	}
};

// Função para obter label do status em português
const getStatusLabel = (status: string): string => {
	switch (status.toLowerCase()) {
		case "active":
			return "Ativa";
		case "canceled":
		case "cancelled":
			return "Cancelada";
		case "paused":
			return "Pausada";
		case "inactive":
			return "Inativa";
		default:
			return status;
	}
};

// Função para obter label da frequência
const getFrequencyLabel = (frequency: string): string => {
	switch (frequency.toLowerCase()) {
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

export function SubscriptionDetailPage() {
	const { id } = useParams<{ id: string }>();
	const navigate = useNavigate();
	const [subscription, setSubscription] =
		useState<SubscriptionDetailData | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	const {
		getSubscription,
		deleteSubscription,
		cancelSubscription,
		activateSubscription,
		pauseSubscription,
	} = useSubscriptions();

	// Carregar dados da subscription
	useEffect(() => {
		const loadSubscription = async () => {
			if (!id) {
				setError("ID da assinatura não fornecido");
				setLoading(false);
				return;
			}

			try {
				setLoading(true);
				setError(null);
				console.log("🔍 Carregando assinatura:", id);

				const subscriptionData = await getSubscription(id);
				const mappedData = mapSubscriptionData(subscriptionData);
				setSubscription(mappedData);

				console.log("✅ Assinatura carregada:", mappedData);
			} catch (err) {
				console.error("❌ Erro ao carregar assinatura:", err);
				setError(
					err instanceof Error ? err.message : "Erro ao carregar assinatura"
				);
			} finally {
				setLoading(false);
			}
		};

		loadSubscription();
	}, [id, getSubscription]);

	// Handlers para ações
	const handleEdit = () => {
		navigate(`/subscriptions/edit/${id}`);
	};

	const handleDelete = async () => {
		if (!id || !subscription) return;

		if (
			window.confirm(
				"Tem certeza que deseja excluir esta assinatura? Esta ação não pode ser desfeita."
			)
		) {
			try {
				console.log("🗑️ Excluindo assinatura:", id);
				await deleteSubscription(id);
				console.log("✅ Assinatura excluída com sucesso");
				navigate("/subscriptions", {
					state: { success: "Assinatura excluída com sucesso!" },
				});
			} catch (err) {
				console.error("❌ Erro ao excluir assinatura:", err);
				alert("Erro ao excluir assinatura. Tente novamente.");
			}
		}
	};

	const handleCancel = async () => {
		if (!id || !subscription) return;

		if (window.confirm("Tem certeza que deseja cancelar esta assinatura?")) {
			try {
				console.log("⏸️ Cancelando assinatura:", id);
				const updatedSubscription = await cancelSubscription(id);
				const mappedData = mapSubscriptionData(updatedSubscription);
				setSubscription(mappedData);
				console.log("✅ Assinatura cancelada");
			} catch (err) {
				console.error("❌ Erro ao cancelar assinatura:", err);
				alert("Erro ao cancelar assinatura. Tente novamente.");
			}
		}
	};

	const handleActivate = async () => {
		if (!id || !subscription) return;

		try {
			console.log("▶️ Ativando assinatura:", id);
			const updatedSubscription = await activateSubscription(id);
			const mappedData = mapSubscriptionData(updatedSubscription);
			setSubscription(mappedData);
			console.log("✅ Assinatura ativada");
		} catch (err) {
			console.error("❌ Erro ao ativar assinatura:", err);
			alert("Erro ao ativar assinatura. Tente novamente.");
		}
	};

	const handlePause = async () => {
		if (!id || !subscription) return;

		if (window.confirm("Tem certeza que deseja pausar esta assinatura?")) {
			try {
				console.log("⏸️ Pausando assinatura:", id);
				const updatedSubscription = await pauseSubscription(id);
				const mappedData = mapSubscriptionData(updatedSubscription);
				setSubscription(mappedData);
				console.log("✅ Assinatura pausada");
			} catch (err) {
				console.error("❌ Erro ao pausar assinatura:", err);
				alert("Erro ao pausar assinatura. Tente novamente.");
			}
		}
	};

	// Estados de loading e erro
	if (loading) {
		return (
			<div className="flex-1 bg-white p-6">
				<div className="max-w-[1200px] mx-auto">
					<div className="flex items-center justify-center h-64">
						<div className="text-center">
							<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
							<p className="text-gray-600">
								Carregando detalhes da assinatura...
							</p>
						</div>
					</div>
				</div>
			</div>
		);
	}

	if (error) {
		return (
			<div className="flex-1 bg-white p-6">
				<div className="max-w-[1200px] mx-auto">
					<div className="flex items-center justify-center h-64">
						<div className="text-center">
							<p className="text-red-600 mb-4">❌ {error}</p>
							<div className="flex gap-2 justify-center">
								<Button
									onClick={() => navigate("/subscriptions")}
									variant="outline"
								>
									Voltar para Lista
								</Button>
								<Button
									onClick={() => window.location.reload()}
									variant="default"
								>
									Tentar Novamente
								</Button>
							</div>
						</div>
					</div>
				</div>
			</div>
		);
	}

	if (!subscription) {
		return (
			<div className="flex-1 bg-white p-6">
				<div className="max-w-[1200px] mx-auto">
					<div className="flex items-center justify-center h-64">
						<div className="text-center">
							<p className="text-gray-600 mb-4">Assinatura não encontrada</p>
							<Button
								onClick={() => navigate("/subscriptions")}
								variant="outline"
							>
								Voltar para Lista
							</Button>
						</div>
					</div>
				</div>
			</div>
		);
	}

	return (
		<div className="flex-1 bg-gray-50 p-6">
			<div className="max-w-[1200px] mx-auto">
				{/* Header */}
				<div className="flex items-center justify-between mb-8">
					<div className="flex items-center gap-4">
						<Button
							variant="ghost"
							size="icon"
							onClick={() => navigate("/subscriptions")}
							className="hover:bg-gray-100"
						>
							<ArrowLeft className="h-4 w-4" />
						</Button>
						<div>
							<h1 className="text-2xl font-semibold text-gray-900">
								{subscription.name}
							</h1>
							<p className="text-sm text-gray-600 mt-1">
								Detalhes da assinatura #{subscription.id.slice(0, 8)}
							</p>
						</div>
					</div>

					<div className="flex items-center gap-2">
						{/* Botões de ação baseados no status */}
						{subscription.status === "active" && (
							<>
								<Button
									variant="outline"
									size="sm"
									onClick={handlePause}
									className="text-yellow-600 border-yellow-300 hover:bg-yellow-50"
								>
									<Pause className="h-4 w-4 mr-2" />
									Pausar
								</Button>
								<Button
									variant="outline"
									size="sm"
									onClick={handleCancel}
									className="text-red-600 border-red-300 hover:bg-red-50"
								>
									Cancelar
								</Button>
							</>
						)}

						{(subscription.status === "canceled" ||
							subscription.status === "paused") && (
							<Button
								variant="outline"
								size="sm"
								onClick={handleActivate}
								className="text-green-600 border-green-300 hover:bg-green-50"
							>
								<Play className="h-4 w-4 mr-2" />
								Ativar
							</Button>
						)}

						<Button variant="outline" size="sm" onClick={handleEdit}>
							<Edit className="h-4 w-4 mr-2" />
							Editar
						</Button>

						<Button
							variant="outline"
							size="sm"
							onClick={handleDelete}
							className="text-red-600 border-red-300 hover:bg-red-50"
						>
							<Trash className="h-4 w-4 mr-2" />
							Excluir
						</Button>
					</div>
				</div>

				{/* Cards de informações */}
				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
					{/* Status */}
					<Card>
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
							<CardTitle className="text-sm font-medium">Status</CardTitle>
							<Badge className={getStatusColor(subscription.status)}>
								{getStatusLabel(subscription.status)}
							</Badge>
						</CardHeader>
						<CardContent>
							<div className="text-2xl font-bold">
								{getStatusLabel(subscription.status)}
							</div>
						</CardContent>
					</Card>

					{/* Valor */}
					<Card>
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
							<CardTitle className="text-sm font-medium">Valor</CardTitle>
							<DollarSign className="h-4 w-4 text-muted-foreground" />
						</CardHeader>
						<CardContent>
							<div className="text-2xl font-bold">
								{formatCurrency(subscription.price)}
							</div>
							<p className="text-xs text-muted-foreground">
								{getFrequencyLabel(subscription.frequency)}
							</p>
						</CardContent>
					</Card>

					{/* Próxima cobrança */}
					<Card>
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
							<CardTitle className="text-sm font-medium">
								Próxima Cobrança
							</CardTitle>
							<Calendar className="h-4 w-4 text-muted-foreground" />
						</CardHeader>
						<CardContent>
							<div className="text-2xl font-bold">
								{formatters.date(subscription.nextBillingDate)}
							</div>
							<p className="text-xs text-muted-foreground">
								{formatters.dateRelative(subscription.nextBillingDate)}
							</p>
						</CardContent>
					</Card>
				</div>

				{/* Informações detalhadas */}
				<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
					{/* Informações do Cliente */}
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<User className="h-5 w-5" />
								Informações do Cliente
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div>
								<label className="text-sm font-medium text-gray-500">
									Nome
								</label>
								<p className="text-sm font-medium">
									{subscription.customer.name}
								</p>
							</div>
							<div>
								<label className="text-sm font-medium text-gray-500">
									Email
								</label>
								<p className="text-sm">{subscription.customer.email}</p>
							</div>
							{subscription.customer.phone && (
								<div>
									<label className="text-sm font-medium text-gray-500">
										Telefone
									</label>
									<p className="text-sm">{subscription.customer.phone}</p>
								</div>
							)}
							<div>
								<label className="text-sm font-medium text-gray-500">
									ID do Cliente
								</label>
								<p className="text-sm font-mono text-gray-600">
									{subscription.customer.id}
								</p>
							</div>
						</CardContent>
					</Card>

					{/* Informações da Assinatura */}
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Package className="h-5 w-5" />
								Detalhes da Assinatura
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div>
								<label className="text-sm font-medium text-gray-500">
									Nome
								</label>
								<p className="text-sm font-medium">{subscription.name}</p>
							</div>
							<div>
								<label className="text-sm font-medium text-gray-500">
									Frequência
								</label>
								<p className="text-sm">
									{getFrequencyLabel(subscription.frequency)}
								</p>
							</div>
							<div>
								<label className="text-sm font-medium text-gray-500">
									Valor
								</label>
								<p className="text-sm font-medium">
									{formatters.currency(subscription.price)}
								</p>
							</div>
							<div>
								<label className="text-sm font-medium text-gray-500">
									ID da Assinatura
								</label>
								<p className="text-sm font-mono text-gray-600">
									{subscription.id}
								</p>
							</div>
						</CardContent>
					</Card>

					{/* Informações de Data */}
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Clock className="h-5 w-5" />
								Datas Importantes
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div>
								<label className="text-sm font-medium text-gray-500">
									Data de Criação
								</label>
								<p className="text-sm">
									{formatters.dateTime(subscription.createdAt)}
								</p>
							</div>
							<div>
								<label className="text-sm font-medium text-gray-500">
									Última Atualização
								</label>
								<p className="text-sm">
									{formatters.dateTime(subscription.updatedAt)}
								</p>
							</div>
							<div>
								<label className="text-sm font-medium text-gray-500">
									Próxima Cobrança
								</label>
								<p className="text-sm font-medium">
									{formatters.dateTime(subscription.nextBillingDate)}
								</p>
							</div>
						</CardContent>
					</Card>

					{/* Informações da Organização */}
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Package className="h-5 w-5" />
								Organização
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div>
								<label className="text-sm font-medium text-gray-500">
									Nome
								</label>
								<p className="text-sm font-medium">
									{subscription.organization.name}
								</p>
							</div>
							<div>
								<label className="text-sm font-medium text-gray-500">
									ID da Organização
								</label>
								<p className="text-sm font-mono text-gray-600">
									{subscription.organization.id}
								</p>
							</div>
						</CardContent>
					</Card>
				</div>

				{/* Histórico de Faturas (se disponível) */}
				{subscription.invoices && subscription.invoices.length > 0 && (
					<Card className="mt-6">
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<CreditCard className="h-5 w-5" />
								Histórico de Faturas
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="text-sm text-gray-600">
								{subscription.invoices.length} fatura(s) encontrada(s)
							</div>
							{/* Aqui poderia ser implementada uma tabela com as faturas */}
						</CardContent>
					</Card>
				)}
			</div>
		</div>
	);
}

export default SubscriptionDetailPage;
