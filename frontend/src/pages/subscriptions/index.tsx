import React, { useState, memo, useEffect, useMemo, useCallback } from "react";
import { Input } from "../../components/ui/input";
import { Plus, ArrowUpDown, Columns2, Edit, Trash } from "lucide-react";
import { Button } from "../../components/ui/button";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "../../components/ui/table";
import {
	ColumnDef,
	ColumnFiltersState,
	SortingState,
	VisibilityState,
	flexRender,
	getCoreRowModel,
	getFilteredRowModel,
	getPaginationRowModel,
	getSortedRowModel,
	useReactTable,
	Column,
} from "@tanstack/react-table";
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuTrigger,
} from "../../components/ui/dropdown-menu";
import { useSubscriptions } from "../../hooks/useSubscriptions";
import useCustomers from "../../hooks/useCustomers";
import { Subscription as BackendSubscription } from "../../types";
import CreateSubscriptionSheet from "./CreateSubscriptionSheet";
import { SubscriptionDetailSheet } from "./SubscriptionDetailSheet";

// Tipos adaptados baseados no backend Subscription
type SubscriptionStatus = "active" | "canceled" | "overdue";
type PaymentMethod = "boleto" | "pix" | "cartão";

// Interface adaptada para usar os dados do Subscription do backend
interface SubscriptionDisplay {
	id: string;
	customer: string; // exibir email/nome do customer
	product: string; // exibir nome do product
	startDate: string;
	expiresAt: string;
	status: SubscriptionStatus;
	paymentMethod: PaymentMethod;
	createdAt: string;
	updatedAt: string;
}

// Função para mapear BackendSubscription para SubscriptionDisplay
const mapSubscriptionToDisplay = (
	subscription: BackendSubscription
): SubscriptionDisplay => {
	// Extrair informações do customer
	const customerInfo = subscription.customer
		? typeof subscription.customer === "string"
			? subscription.customer
			: (subscription.customer as { email?: string; name?: string }).email ||
			  (subscription.customer as { email?: string; name?: string }).name ||
			  "Cliente"
		: "N/A";

	// O backend Subscription não tem product nem as datas que esperamos
	// Vamos usar os campos disponíveis no tipo real: name, nextBillingDate, etc.
	const productInfo = subscription.name || "Assinatura";

	return {
		id: subscription.id,
		customer: customerInfo,
		product: productInfo,
		startDate: new Date(subscription.created_at).toLocaleDateString("pt-BR"),
		expiresAt: new Date(subscription.nextBillingDate).toLocaleDateString(
			"pt-BR"
		),
		status: subscription.status as SubscriptionStatus,
		paymentMethod: "boleto" as PaymentMethod, // Valor padrão já que não temos no tipo
		createdAt: new Date(subscription.created_at).toLocaleDateString("pt-BR"),
		updatedAt: new Date(subscription.updated_at).toLocaleDateString("pt-BR"),
	};
};

// Função para obter a cor de fundo baseada no status
const getStatusBgColor = (status: SubscriptionStatus): string => {
	switch (status) {
		case "active":
			return "bg-green-100 text-green-800";
		case "canceled":
			return "bg-red-100 text-red-800";
		case "overdue":
			return "bg-yellow-100 text-yellow-800";
		default:
			return "bg-gray-100 text-gray-800";
	}
};

// Componente de filtro memorizado para evitar re-renderizações
interface FilterInputProps {
	column: Column<SubscriptionDisplay, unknown>;
	placeholder: string;
}

const FilterInput = memo(({ column, placeholder }: FilterInputProps) => {
	const [value, setValue] = useState<string>(
		(column.getFilterValue() as string) ?? ""
	);

	// Função para aplicar o filtro quando Enter for pressionado
	const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
		if (e.key === "Enter") {
			column.setFilterValue(value);
		}
	};

	return (
		<Input
			placeholder={placeholder}
			value={value}
			onChange={(e) => setValue(e.target.value)}
			onKeyDown={handleKeyDown}
			onBlur={() => column.setFilterValue(value)}
			className="text-sm"
		/>
	);
});

FilterInput.displayName = "FilterInput";

export function SubscriptionsPage() {
	// Hook para buscar subscriptions
	const {
		subscriptions: backendSubscriptions,
		loading,
		error,
		fetchSubscriptions,
		deleteSubscription,
		cancelSubscription,
		activateSubscription,
		updateSubscription,
	} = useSubscriptions();

	// Hook para buscar customers
	const { customers, fetchCustomers } = useCustomers();

	// Estados para a tabela
	const [sorting, setSorting] = useState<SortingState>([]);
	const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
	const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
	const [rowSelection, setRowSelection] = useState({});

	// Estado para o sheet de criação
	const [isCreateSheetOpen, setIsCreateSheetOpen] = useState(false);

	// Estado para o sheet de detalhes
	const [isDetailSheetOpen, setIsDetailSheetOpen] = useState(false);
	const [selectedSubscription, setSelectedSubscription] =
		useState<BackendSubscription | null>(null);

	// Mapear subscriptions para display usando useMemo para evitar recriação desnecessária
	const subscriptions: SubscriptionDisplay[] = useMemo(() => {
		if (!backendSubscriptions || !Array.isArray(backendSubscriptions)) {
			return [];
		}
		return backendSubscriptions.map(mapSubscriptionToDisplay);
	}, [backendSubscriptions]);

	// Log uma única vez quando os dados mudarem
	useEffect(() => {
		if (error) {
			console.error(
				"❌ SubscriptionsPage - Erro ao carregar assinaturas:",
				error
			);
		}
	}, [error]);

	// Buscar customers quando componente monta
	useEffect(() => {
		fetchCustomers();
	}, [fetchCustomers]);

	// Callbacks para ações
	const handleNewSubscription = useCallback(() => {
		setIsCreateSheetOpen(true);
	}, []);

	// Função para abrir detalhes da subscription
	const handleSubscriptionDetails = useCallback(
		(subscription: BackendSubscription) => {
			setSelectedSubscription(subscription);
			setIsDetailSheetOpen(true);
		},
		[]
	);

	// Função para fechar sheet de detalhes
	const handleCloseSubscriptionDetails = useCallback(() => {
		setIsDetailSheetOpen(false);
		setSelectedSubscription(null);
	}, []);

	// Função para editar subscription
	const handleEditSubscription = useCallback(
		(subscriptionId: string) => {
			const subscription = backendSubscriptions?.find(
				(sub) => sub.id === subscriptionId
			);
			if (subscription) {
				handleSubscriptionDetails(subscription);
			}
		},
		[backendSubscriptions, handleSubscriptionDetails]
	);

	// Função para atualizar subscription
	const handleUpdateSubscription = useCallback(
		async (id: string, data: Partial<BackendSubscription>) => {
			try {
				await updateSubscription(id, data);
				console.log("✅ Assinatura atualizada com sucesso");
			} catch (err) {
				console.error("❌ Erro ao atualizar assinatura:", err);
				alert("Erro ao atualizar assinatura. Verifique o console.");
			}
		},
		[updateSubscription]
	);

	// Função para deletar subscription
	const handleDeleteSubscription = useCallback(
		async (id: string) => {
			try {
				await deleteSubscription(id);
				console.log("✅ Assinatura excluída com sucesso");
				// Fechar sheet se a assinatura excluída estiver sendo visualizada
				if (selectedSubscription?.id === id) {
					handleCloseSubscriptionDetails();
				}
			} catch (err) {
				console.error("❌ Erro ao excluir assinatura:", err);
				alert("Erro ao excluir assinatura. Verifique o console.");
			}
		},
		[deleteSubscription, selectedSubscription, handleCloseSubscriptionDetails]
	);

	const handleRowClick = useCallback(
		(subscription: SubscriptionDisplay) => {
			const backendSubscription = backendSubscriptions?.find(
				(sub) => sub.id === subscription.id
			);
			if (backendSubscription) {
				handleSubscriptionDetails(backendSubscription);
			}
		},
		[backendSubscriptions, handleSubscriptionDetails]
	);

	// Função handleCreateSubscription removida - agora o CreateSubscriptionSheet gerencia a criação diretamente

	// Definição das colunas
	const columns: ColumnDef<SubscriptionDisplay>[] = [
		{
			accessorKey: "customer",
			header: ({ column }) => (
				<div className="flex">
					<FilterInput column={column} placeholder="Cliente" />
					<Button
						variant="ghost"
						onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
						className="w-2"
					>
						<ArrowUpDown className="h-4 w-4" />
					</Button>
				</div>
			),
			cell: ({ row }) => (
				<div className="font-medium">{row.getValue("customer")}</div>
			),
		},
		{
			accessorKey: "product",
			header: ({ column }) => (
				<div className="flex">
					<FilterInput column={column} placeholder="Produto" />
					<Button
						variant="ghost"
						onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
					>
						<ArrowUpDown className="h-4 w-4" />
					</Button>
				</div>
			),
			cell: ({ row }) => (
				<div className="font-medium">{row.getValue("product")}</div>
			),
		},
		{
			accessorKey: "status",
			header: ({ column }) => (
				<div className="flex">
					<FilterInput column={column} placeholder="Status" />
					<Button
						variant="ghost"
						onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
						className="w-2"
					>
						<ArrowUpDown className="h-4 w-2" />
					</Button>
				</div>
			),
			cell: ({ row }) => {
				const status = row.getValue("status") as SubscriptionStatus;
				const statusLabels = {
					active: "Ativa",
					canceled: "Cancelada",
					overdue: "Vencida",
				};
				return (
					<span
						className={`px-2 py-1 rounded-md font-medium ${getStatusBgColor(
							status
						)}`}
					>
						{statusLabels[status] || status}
					</span>
				);
			},
		},
		{
			accessorKey: "startDate",
			header: ({ column }) => (
				<div className="flex">
					<FilterInput column={column} placeholder="Data de Início" />
					<Button
						variant="ghost"
						onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
					>
						<ArrowUpDown className="h-4 w-4" />
					</Button>
				</div>
			),
			cell: ({ row }) => <div>{row.getValue("startDate")}</div>,
		},
		{
			accessorKey: "expiresAt",
			header: ({ column }) => (
				<div className="flex">
					<FilterInput column={column} placeholder="Data de Expiração" />
					<Button
						variant="ghost"
						onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
					>
						<ArrowUpDown className="h-4 w-4" />
					</Button>
				</div>
			),
			cell: ({ row }) => <div>{row.getValue("expiresAt")}</div>,
		},
		{
			accessorKey: "paymentMethod",
			header: ({ column }) => (
				<div className="flex">
					<FilterInput column={column} placeholder="Forma de Pagamento" />
					<Button
						variant="ghost"
						onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
					>
						<ArrowUpDown className="h-4 w-4" />
					</Button>
				</div>
			),
			cell: ({ row }) => {
				const paymentMethod = row.getValue("paymentMethod") as PaymentMethod;
				const formatPayment = (method: PaymentMethod) => {
					switch (method) {
						case "cartão":
							return "Cartão";
						case "boleto":
							return "Boleto";
						case "pix":
							return "PIX";
						default:
							return method;
					}
				};
				return <div>{formatPayment(paymentMethod)}</div>;
			},
		},
		{
			id: "actions",
			enableHiding: false,
			header: () => (
				<div className="text-right">
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button variant="ghost" className="h-8 w-8 p-0">
								<Columns2 className="h-5 w-5 hover:cursor-pointer" />
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end">
							{table
								.getAllColumns()
								.filter((column) => column.getCanHide())
								.map((column) => {
									return (
										<DropdownMenuCheckboxItem
											key={column.id}
											className="capitalize"
											checked={column.getIsVisible()}
											onCheckedChange={(value) =>
												column.toggleVisibility(!!value)
											}
										>
											{column.id}
										</DropdownMenuCheckboxItem>
									);
								})}
						</DropdownMenuContent>
					</DropdownMenu>
				</div>
			),
			cell: ({ row }) => {
				const subscription = row.original;
				return (
					<div className="text-right flex justify-end gap-2">
						<Button
							variant="ghost"
							size="icon"
							onClick={(e) => {
								e.stopPropagation();
								handleEditSubscription(subscription.id);
							}}
						>
							<Edit className="h-4 w-4" />
						</Button>
						{subscription.status === "active" && (
							<Button
								variant="ghost"
								size="sm"
								onClick={async (e) => {
									e.stopPropagation();
									try {
										console.log("⏸️ Cancelando assinatura:", subscription.id);
										await cancelSubscription(subscription.id);
										console.log("✅ Assinatura cancelada");
									} catch (err) {
										console.error("❌ Erro ao cancelar assinatura:", err);
									}
								}}
							>
								Cancelar
							</Button>
						)}
						{subscription.status === "canceled" && (
							<Button
								variant="ghost"
								size="sm"
								onClick={async (e) => {
									e.stopPropagation();
									try {
										console.log("▶️ Ativando assinatura:", subscription.id);
										await activateSubscription(subscription.id);
										console.log("✅ Assinatura ativada");
									} catch (err) {
										console.error("❌ Erro ao ativar assinatura:", err);
									}
								}}
							>
								Ativar
							</Button>
						)}
						<Button
							variant="ghost"
							size="icon"
							onClick={async (e) => {
								e.stopPropagation();
								if (
									window.confirm(
										"Tem certeza que deseja excluir esta assinatura?"
									)
								) {
									try {
										console.log("🗑️ Excluindo assinatura:", subscription.id);
										await deleteSubscription(subscription.id);
										console.log("✅ Assinatura excluída com sucesso");
									} catch (err) {
										console.error("❌ Erro ao excluir assinatura:", err);
										alert("Erro ao excluir assinatura. Verifique o console.");
									}
								}
							}}
						>
							<Trash className="h-4 w-4" />
						</Button>
					</div>
				);
			},
		},
	];

	const table = useReactTable({
		data: subscriptions,
		columns,
		onSortingChange: setSorting,
		onColumnFiltersChange: setColumnFilters,
		getCoreRowModel: getCoreRowModel(),
		getPaginationRowModel: getPaginationRowModel(),
		getSortedRowModel: getSortedRowModel(),
		getFilteredRowModel: getFilteredRowModel(),
		onColumnVisibilityChange: setColumnVisibility,
		onRowSelectionChange: setRowSelection,
		state: {
			sorting,
			columnFilters,
			columnVisibility,
			rowSelection,
		},
	});

	// Função para criar uma nova assinatura

	// Mostrar loading
	if (loading) {
		return (
			<div className="flex-1 bg-white p-6">
				<div className="max-w-[1200px] mx-auto">
					<div className="flex items-center justify-center h-64">
						<div className="text-center">
							<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
							<p className="text-gray-600">Carregando assinaturas...</p>
						</div>
					</div>
				</div>
			</div>
		);
	}

	// Mostrar erro
	if (error) {
		return (
			<div className="flex-1 bg-white p-6">
				<div className="max-w-[1200px] mx-auto">
					<div className="flex items-center justify-center h-64">
						<div className="text-center">
							<p className="text-red-600 mb-4">❌ Erro: {error}</p>
							<Button
								onClick={() => {
									console.log("🔄 Recarregando assinaturas...");
									fetchSubscriptions();
								}}
								variant="outline"
							>
								Tentar Novamente
							</Button>
						</div>
					</div>
				</div>
			</div>
		);
	}

	return (
		<div className="flex-1 bg-white p-6">
			<div className="max-w-[1200px] mx-auto">
				<div className="flex items-center justify-between mb-8">
					<div className="flex items-center gap-2">
						<h1 className="text-2xl font-semibold text-gray-900">
							Assinaturas
						</h1>
						{subscriptions.length > 0 && (
							<span className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded-full">
								{subscriptions.length} assinatura
								{subscriptions.length !== 1 ? "s" : ""}
							</span>
						)}
					</div>
					<div className="flex items-center gap-2">
						<Button
							onClick={handleNewSubscription}
							className="bg-[--n-active] hover:bg-[--n-active]/90 text-white"
						>
							<Plus className="h-4 w-4 mr-2" />
							Nova Assinatura
						</Button>
					</div>
				</div>

				{subscriptions.length === 0 ? (
					<div className="text-center py-12">
						<p className="text-gray-600 mb-4">Nenhuma assinatura encontrada</p>
						<p className="text-sm text-gray-500 mb-6">
							Crie sua primeira assinatura para começar
						</p>
						<Button
							onClick={handleNewSubscription}
							className="bg-[--n-active] hover:bg-[--n-active]/90 text-white"
						>
							<Plus className="h-4 w-4 mr-2" />
							Criar Primeira Assinatura
						</Button>
					</div>
				) : (
					<div className="rounded-md border-none">
						<Table className="mt-4">
							<TableHeader className="border-b-1 border-b-gray-100 pb-4">
								{table.getHeaderGroups().map((headerGroup) => (
									<TableRow key={headerGroup.id} className="border-b-0">
										{headerGroup.headers.map((header) => (
											<TableHead key={header.id} className="pb-4">
												{header.isPlaceholder
													? null
													: flexRender(
															header.column.columnDef.header,
															header.getContext()
													  )}
											</TableHead>
										))}
									</TableRow>
								))}
							</TableHeader>
							<TableBody className="pt-4">
								{table.getRowModel().rows?.length ? (
									table.getRowModel().rows.map((row, index) => (
										<TableRow
											key={row.id}
											data-state={row.getIsSelected() && "selected"}
											className={`hover:bg-gray-50 ${
												index === 0 ? "pt-4" : ""
											} cursor-pointer`}
											onClick={() => handleRowClick(row.original)}
										>
											{row.getVisibleCells().map((cell) => (
												<TableCell key={cell.id}>
													{flexRender(
														cell.column.columnDef.cell,
														cell.getContext()
													)}
												</TableCell>
											))}
										</TableRow>
									))
								) : (
									<TableRow>
										<TableCell
											colSpan={columns.length}
											className="h-24 text-center"
										>
											Nenhum resultado encontrado nos filtros.
										</TableCell>
									</TableRow>
								)}
							</TableBody>
						</Table>
					</div>
				)}
				<div className="flex items-center justify-end space-x-2 py-4">
					<div className="flex-1 text-sm text-muted-foreground">
						{table.getFilteredSelectedRowModel().rows.length} de{" "}
						{table.getFilteredRowModel().rows.length} linha(s) selecionada(s).
					</div>
					<div className="space-x-2">
						<Button
							variant="outline"
							size="sm"
							onClick={() => table.previousPage()}
							disabled={!table.getCanPreviousPage()}
						>
							Anterior
						</Button>
						<Button
							variant="outline"
							size="sm"
							onClick={() => table.nextPage()}
							disabled={!table.getCanNextPage()}
						>
							Próximo
						</Button>
					</div>
				</div>
			</div>

			{/* Sheet para criação de nova assinatura */}
			<CreateSubscriptionSheet
				open={isCreateSheetOpen}
				onOpenChange={setIsCreateSheetOpen}
			/>

			{/* Sheet para detalhes/edição de assinatura */}
			<SubscriptionDetailSheet
				open={isDetailSheetOpen}
				onOpenChange={handleCloseSubscriptionDetails}
				subscription={selectedSubscription}
				customers={customers}
				onUpdate={handleUpdateSubscription}
				onDelete={handleDeleteSubscription}
				loading={loading}
			/>
		</div>
	);
}

export default SubscriptionsPage;
