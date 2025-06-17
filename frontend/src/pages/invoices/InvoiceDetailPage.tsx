import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
	ArrowLeft,
	Edit,
	Trash2,
	CheckCircle,
	XCircle,
	AlertCircle,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "../../components/ui/alert-dialog";
import { useInvoices } from "../../hooks/useInvoices";
import { Invoice } from "../../types";

// Função para formatar moeda
const formatCurrency = (value: number | string): string => {
	const numValue = typeof value === "string" ? parseFloat(value) : value;
	if (isNaN(numValue)) return "R$ 0,00";
	return `R$ ${numValue.toFixed(2).replace(".", ",")}`;
};

// Função para formatar data
const formatDate = (dateString: string): string => {
	try {
		const date = new Date(dateString);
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
const formatDateTime = (dateString: string): string => {
	try {
		const date = new Date(dateString);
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
		case "paid":
			return "bg-green-100 text-green-800 border-green-200";
		case "pending":
			return "bg-yellow-100 text-yellow-800 border-yellow-200";
		case "overdue":
			return "bg-red-100 text-red-800 border-red-200";
		case "canceled":
			return "bg-gray-100 text-gray-800 border-gray-200";
		default:
			return "bg-gray-100 text-gray-800 border-gray-200";
	}
};

// Função para traduzir status
const translateStatus = (status: string) => {
	switch (status) {
		case "paid":
			return "Pago";
		case "pending":
			return "Pendente";
		case "overdue":
			return "Vencido";
		case "canceled":
			return "Cancelado";
		default:
			return status;
	}
};

// Função para traduzir método de pagamento
const translatePaymentMethod = (method: string) => {
	switch (method) {
		case "boleto":
			return "Boleto Bancário";
		case "pix":
			return "PIX";
		case "cartão":
			return "Cartão de Crédito";
		default:
			return method;
	}
};

export function InvoiceDetailPage() {
	const { id } = useParams<{ id: string }>();
	const navigate = useNavigate();
	const { getInvoice, deleteInvoice, markAsPaid, cancelInvoice } =
		useInvoices();

	const [invoice, setInvoice] = useState<Invoice | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [actionLoading, setActionLoading] = useState<string | null>(null);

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
				const invoiceData = await getInvoice(id);
				setInvoice(invoiceData);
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
	}, [id, getInvoice]);

	// Função para marcar como pago
	const handleMarkAsPaid = async () => {
		if (!invoice) return;

		try {
			setActionLoading("markAsPaid");
			const updatedInvoice = await markAsPaid(invoice.id);
			setInvoice(updatedInvoice);
		} catch (err) {
			console.error("Erro ao marcar como pago:", err);
			alert("Erro ao marcar fatura como paga");
		} finally {
			setActionLoading(null);
		}
	};

	// Função para cancelar
	const handleCancel = async () => {
		if (!invoice) return;

		try {
			setActionLoading("cancel");
			const updatedInvoice = await cancelInvoice(invoice.id);
			setInvoice(updatedInvoice);
		} catch (err) {
			console.error("Erro ao cancelar fatura:", err);
			alert("Erro ao cancelar fatura");
		} finally {
			setActionLoading(null);
		}
	};

	// Função para excluir
	const handleDelete = async () => {
		if (!invoice) return;

		try {
			setActionLoading("delete");
			await deleteInvoice(invoice.id);
			navigate("/invoices");
		} catch (err) {
			console.error("Erro ao excluir fatura:", err);
			alert("Erro ao excluir fatura");
			setActionLoading(null);
		}
	};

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
						<p className="mt-2 text-gray-600">
							Carregando detalhes da fatura...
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
						onClick={() => navigate("/invoices")}
					>
						<ArrowLeft className="h-4 w-4" />
					</Button>
					<h2 className="text-3xl font-bold tracking-tight">Erro</h2>
				</div>
				<Card>
					<CardContent className="pt-6">
						<div className="text-center">
							<AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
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
							<AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
							<h3 className="text-lg font-semibold mb-2">
								Fatura não encontrada
							</h3>
							<p className="text-gray-600 mb-4">
								A fatura solicitada não foi encontrada ou você não tem permissão
								para visualizá-la.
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
							Fatura #{invoice.id.slice(-8)}
						</h2>
						<p className="text-gray-600">Detalhes completos da fatura</p>
					</div>
				</div>

				{/* Botões de ação */}
				<div className="flex items-center space-x-2">
					<Button
						variant="outline"
						onClick={() => navigate(`/invoices/edit/${invoice.id}`)}
						disabled={actionLoading !== null}
					>
						<Edit className="h-4 w-4 mr-2" />
						Editar
					</Button>

					{/* Botão marcar como pago - apenas para pendentes e vencidas */}
					{(invoice.status === "pending" || invoice.status === "overdue") && (
						<Button
							variant="default"
							onClick={handleMarkAsPaid}
							disabled={actionLoading !== null}
							className="bg-green-600 hover:bg-green-700"
						>
							{actionLoading === "markAsPaid" ? (
								<div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
							) : (
								<CheckCircle className="h-4 w-4 mr-2" />
							)}
							Marcar como Pago
						</Button>
					)}

					{/* Botão cancelar - apenas para pendentes */}
					{invoice.status === "pending" && (
						<Button
							variant="outline"
							onClick={handleCancel}
							disabled={actionLoading !== null}
							className="border-orange-300 text-orange-700 hover:bg-orange-50"
						>
							{actionLoading === "cancel" ? (
								<div className="animate-spin rounded-full h-4 w-4 border-b-2 border-orange-700 mr-2"></div>
							) : (
								<XCircle className="h-4 w-4 mr-2" />
							)}
							Cancelar
						</Button>
					)}

					{/* Botão excluir */}
					<AlertDialog>
						<AlertDialogTrigger asChild>
							<Button
								variant="outline"
								disabled={actionLoading !== null}
								className="border-red-300 text-red-700 hover:bg-red-50"
							>
								<Trash2 className="h-4 w-4 mr-2" />
								Excluir
							</Button>
						</AlertDialogTrigger>
						<AlertDialogContent>
							<AlertDialogHeader>
								<AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
								<AlertDialogDescription>
									Tem certeza que deseja excluir esta fatura? Esta ação não pode
									ser desfeita.
								</AlertDialogDescription>
							</AlertDialogHeader>
							<AlertDialogFooter>
								<AlertDialogCancel>Cancelar</AlertDialogCancel>
								<AlertDialogAction
									onClick={handleDelete}
									className="bg-red-600 hover:bg-red-700"
									disabled={actionLoading === "delete"}
								>
									{actionLoading === "delete" ? "Excluindo..." : "Excluir"}
								</AlertDialogAction>
							</AlertDialogFooter>
						</AlertDialogContent>
					</AlertDialog>
				</div>
			</div>

			{/* Cards de informações */}
			<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
				{/* Status e Valor */}
				<Card>
					<CardHeader>
						<CardTitle className="text-lg">Status e Valor</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div>
							<p className="text-sm text-gray-600 mb-1">Status</p>
							<Badge className={getStatusColor(invoice.status)}>
								{translateStatus(invoice.status)}
							</Badge>
						</div>
						<div>
							<p className="text-sm text-gray-600 mb-1">Valor</p>
							<p className="text-2xl font-bold text-green-600">
								{formatCurrency(invoice.amount)}
							</p>
						</div>
						<div>
							<p className="text-sm text-gray-600 mb-1">Moeda</p>
							<p className="font-medium">BRL</p>
						</div>
					</CardContent>
				</Card>

				{/* Datas */}
				<Card>
					<CardHeader>
						<CardTitle className="text-lg">Datas</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div>
							<p className="text-sm text-gray-600 mb-1">Data de Vencimento</p>
							<p className="font-medium">
								{formatDate(invoice.dueDate.toString())}
							</p>
						</div>
						<div>
							<p className="text-sm text-gray-600 mb-1">Criada em</p>
							<p className="font-medium">
								{formatDateTime(invoice.created_at.toString())}
							</p>
						</div>
						<div>
							<p className="text-sm text-gray-600 mb-1">Atualizada em</p>
							<p className="font-medium">
								{formatDateTime(invoice.updated_at.toString())}
							</p>
						</div>
					</CardContent>
				</Card>

				{/* Cliente */}
				<Card>
					<CardHeader>
						<CardTitle className="text-lg">Cliente</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div>
							<p className="text-sm text-gray-600 mb-1">ID do Cliente</p>
							<p className="font-mono text-sm">{invoice.customer.id}</p>
						</div>
					</CardContent>
				</Card>

				{/* Pagamento */}
				<Card>
					<CardHeader>
						<CardTitle className="text-lg">Pagamento</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div>
							<p className="text-sm text-gray-600 mb-1">Método de Pagamento</p>
							<p className="font-medium">
								{translatePaymentMethod(invoice.paymentMethod)}
							</p>
						</div>
						{invoice.gatewayReference && (
							<div>
								<p className="text-sm text-gray-600 mb-1">
									Referência do Gateway
								</p>
								<p className="font-mono text-sm">{invoice.gatewayReference}</p>
							</div>
						)}
					</CardContent>
				</Card>

				{/* Assinatura (se houver) */}
				{invoice.subscription && (
					<Card>
						<CardHeader>
							<CardTitle className="text-lg">Assinatura</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div>
								<p className="text-sm text-gray-600 mb-1">ID da Assinatura</p>
								<p className="font-mono text-sm">
									{typeof invoice.subscription === "object" &&
									invoice.subscription?.id
										? invoice.subscription.id
										: "ID não disponível"}
								</p>
							</div>
						</CardContent>
					</Card>
				)}
			</div>
		</div>
	);
}
