import React, { useState, memo, useEffect, useMemo, useCallback } from "react";
import { Input } from "../../components/ui/input";
import { Plus, ArrowUpDown, Columns2, Edit, Trash, Check } from "lucide-react";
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
import { useInvoices } from "../../hooks/useInvoices";
import useCustomers from "../../hooks/useCustomers";
import { Invoice as BackendInvoice } from "../../types";
import CreateInvoiceSheet from "./CreateInvoiceSheet";
import { InvoiceDetailSheet } from "./InvoiceDetailSheet";
import { CreateInvoiceDTO } from "../../services/invoiceService";

// Tipos adaptados baseados no backend Invoice
type InvoiceStatus = "paid" | "pending" | "canceled" | "overdue";
type PaymentMethod = "boleto" | "pix" | "cartão";

// Interface adaptada para usar os dados do Invoice do backend
interface InvoiceDisplay {
	id: string;
	amount: number; // backend usa 'amount' ao invés de 'value'
	status: InvoiceStatus;
	customer: string; // exibir email/nome do customer
	dueDate: string;
	paymentMethod: PaymentMethod;
	currency: string;
	createdAt: string;
	updatedAt: string;
}

// Função para mapear BackendInvoice para InvoiceDisplay
const mapInvoiceToDisplay = (invoice: BackendInvoice): InvoiceDisplay => {
	// Debug: Log do valor amount recebido da API
	console.log("🔍 Debug - Invoice amount:", {
		raw: invoice.amount,
		type: typeof invoice.amount,
		value: invoice.amount,
		isNaN: isNaN(Number(invoice.amount)),
		converted: Number(invoice.amount),
	});

	// Extrair informações do customer
	const customerInfo = invoice.customer
		? typeof invoice.customer === "string"
			? invoice.customer
			: (invoice.customer as { email?: string; name?: string }).email ||
			  (invoice.customer as { email?: string; name?: string }).name ||
			  "Cliente"
		: "N/A";

	// Garantir que amount seja um número válido
	// Campos decimal do PostgreSQL podem vir como string
	let amount: number;
	if (typeof invoice.amount === "string") {
		amount = parseFloat(invoice.amount);
	} else if (typeof invoice.amount === "number") {
		amount = invoice.amount;
	} else {
		console.error(
			"🚨 Amount com tipo inesperado:",
			typeof invoice.amount,
			invoice.amount
		);
		amount = 0;
	}

	return {
		id: invoice.id,
		amount: isNaN(amount) ? 0 : amount, // Valor padrão 0 se inválido
		status: invoice.status as InvoiceStatus,
		customer: customerInfo,
		dueDate: new Date(invoice.dueDate).toLocaleDateString("pt-BR"),
		paymentMethod: invoice.paymentMethod as PaymentMethod,
		currency: "BRL", // valor fixo para BRL
		createdAt: new Date(invoice.created_at).toLocaleDateString("pt-BR"),
		updatedAt: new Date(invoice.updated_at).toLocaleDateString("pt-BR"),
	};
};

// Função para obter a cor de fundo baseada no status
const getStatusBgColor = (status: InvoiceStatus): string => {
	switch (status) {
		case "paid":
			return "bg-green-100 text-green-800";
		case "pending":
			return "bg-yellow-100 text-yellow-800";
		case "canceled":
			return "bg-gray-100 text-gray-800";
		case "overdue":
			return "bg-red-100 text-red-800";
		default:
			return "bg-gray-100 text-gray-800";
	}
};

// Função para formatar o valor para moeda brasileira
const formatCurrency = (value: number | string): string => {
	console.log("💰 Debug formatCurrency:", { value, type: typeof value });

	const numValue = typeof value === "string" ? parseFloat(value) : value;
	if (isNaN(numValue) || numValue === null || numValue === undefined) {
		console.warn("⚠️ Valor inválido para formatação de moeda:", {
			original: value,
			converted: numValue,
			type: typeof value,
		});
		return "⚠️ Valor inválido";
	}
	return `R$ ${numValue.toFixed(2).replace(".", ",")}`;
};

// Componente de filtro memorizado para evitar re-renderizações
interface FilterInputProps {
	column: Column<InvoiceDisplay, unknown>;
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

export function InvoicesPage() {
	// Hook para buscar invoices
	const {
		invoices: backendInvoices,
		loading,
		error,
		fetchInvoices,
		deleteInvoice,
		markAsPaid,
		createInvoiceFromDTO,
		updateInvoice,
	} = useInvoices();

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
	const [selectedInvoice, setSelectedInvoice] = useState<BackendInvoice | null>(
		null
	);

	// Mapear invoices para display usando useMemo para evitar recriação desnecessária
	const invoices: InvoiceDisplay[] = useMemo(() => {
		if (!backendInvoices || !Array.isArray(backendInvoices)) {
			return [];
		}
		return backendInvoices.map(mapInvoiceToDisplay);
	}, [backendInvoices]);

	// Log uma única vez quando os dados mudarem
	useEffect(() => {
		if (error) {
			console.error("❌ InvoicesPage - Erro ao carregar invoices:", error);
		}
	}, [error]);

	// Callbacks para ações
	const handleNewInvoice = useCallback(() => {
		setIsCreateSheetOpen(true);
	}, []);

	const handleCreateInvoice = useCallback(
		async (invoiceData: CreateInvoiceDTO) => {
			try {
				console.log("🆕 Criando nova fatura:", invoiceData);
				await createInvoiceFromDTO(invoiceData);
				console.log("✅ Fatura criada com sucesso!");
				setIsCreateSheetOpen(false);
				// Atualizar a lista de faturas
				await fetchInvoices();
			} catch (error) {
				console.error("❌ Erro ao criar fatura:", error);
				alert("Erro ao criar fatura. Verifique os dados e tente novamente.");
			}
		},
		[createInvoiceFromDTO, fetchInvoices]
	);

	// Buscar customers quando componente monta
	useEffect(() => {
		fetchCustomers();
	}, [fetchCustomers]);

	// Função para abrir detalhes da invoice
	const handleInvoiceDetails = useCallback((invoice: BackendInvoice) => {
		setSelectedInvoice(invoice);
		setIsDetailSheetOpen(true);
	}, []);

	// Função para fechar sheet de detalhes
	const handleCloseInvoiceDetails = useCallback(() => {
		setIsDetailSheetOpen(false);
		setSelectedInvoice(null);
	}, []);

	// Função para editar invoice
	const handleEditInvoice = useCallback(
		(invoiceId: string) => {
			const invoice = backendInvoices?.find((inv) => inv.id === invoiceId);
			if (invoice) {
				handleInvoiceDetails(invoice);
			}
		},
		[backendInvoices, handleInvoiceDetails]
	);

	// Função para atualizar invoice
	const handleUpdateInvoice = useCallback(
		async (id: string, data: Partial<BackendInvoice>) => {
			try {
				await updateInvoice(id, data);
				console.log("✅ Fatura atualizada com sucesso");
			} catch (err) {
				console.error("❌ Erro ao atualizar fatura:", err);
				alert("Erro ao atualizar fatura. Verifique o console.");
			}
		},
		[updateInvoice]
	);

	// Função para deletar invoice
	const handleDeleteInvoice = useCallback(
		async (id: string) => {
			try {
				await deleteInvoice(id);
				console.log("✅ Fatura excluída com sucesso");
				// Fechar sheet se a fatura excluída estiver sendo visualizada
				if (selectedInvoice?.id === id) {
					handleCloseInvoiceDetails();
				}
			} catch (err) {
				console.error("❌ Erro ao excluir fatura:", err);
				alert("Erro ao excluir fatura. Verifique o console.");
			}
		},
		[deleteInvoice, selectedInvoice, handleCloseInvoiceDetails]
	);

	const handleRowClick = useCallback(
		(invoice: InvoiceDisplay) => {
			const backendInvoice = backendInvoices?.find(
				(inv) => inv.id === invoice.id
			);
			if (backendInvoice) {
				handleInvoiceDetails(backendInvoice);
			}
		},
		[backendInvoices, handleInvoiceDetails]
	);

	// Definição das colunas
	const columns: ColumnDef<InvoiceDisplay>[] = [
		{
			accessorKey: "amount",
			header: ({ column }) => (
				<div className="flex">
					<FilterInput column={column} placeholder="Valor" />
					<Button
						variant="ghost"
						onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
					>
						<ArrowUpDown className="h-4 w-4" />
					</Button>
				</div>
			),
			cell: ({ row }) => {
				const amount = row.getValue("amount") as number;
				const formattedValue = formatCurrency(amount);
				const isError = formattedValue.includes("⚠️");

				return (
					<div
						className={`font-medium ${
							isError ? "text-red-600 bg-red-50 px-2 py-1 rounded" : ""
						}`}
					>
						{formattedValue}
					</div>
				);
			},
		},
		{
			accessorKey: "status",
			header: ({ column }) => (
				<div className=" flex">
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
				const status = row.getValue("status") as InvoiceStatus;
				return (
					<span
						className={`px-2 py-1 rounded-md  font-medium ${getStatusBgColor(
							status
						)}`}
					>
						{status.charAt(0).toUpperCase() + status.slice(1)}
					</span>
				);
			},
		},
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
			accessorKey: "dueDate",
			header: ({ column }) => (
				<div className="flex">
					<FilterInput column={column} placeholder="Data de Vencimento" />
					<Button
						variant="ghost"
						onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
					>
						<ArrowUpDown className="h-4 w-4" />
					</Button>
				</div>
			),
			cell: ({ row }) => <div>{row.getValue("dueDate")}</div>,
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
				const invoice = row.original;
				return (
					<div className="text-right flex justify-end gap-2">
						<Button
							variant="ghost"
							size="icon"
							onClick={(e) => {
								e.stopPropagation();
								handleEditInvoice(invoice.id);
							}}
						>
							<Edit className="h-4 w-4" />
						</Button>
						{invoice.status === "pending" && (
							<Button
								variant="ghost"
								size="sm"
								onClick={async (e) => {
									e.stopPropagation();
									try {
										console.log("💰 Marcando como paga:", invoice.id);
										await markAsPaid(invoice.id);
										console.log("✅ Invoice marcada como paga");
									} catch (err) {
										console.error("❌ Erro ao marcar como paga:", err);
									}
								}}
							>
								<Check className="h-4 w-4" />
							</Button>
						)}
						<Button
							variant="ghost"
							size="icon"
							onClick={async (e) => {
								e.stopPropagation();
								if (
									window.confirm("Tem certeza que deseja excluir esta fatura?")
								) {
									try {
										console.log("🗑️ Excluindo invoice:", invoice.id);
										await deleteInvoice(invoice.id);
										console.log("✅ Invoice excluída com sucesso");
									} catch (err) {
										console.error("❌ Erro ao excluir invoice:", err);
										alert("Erro ao excluir fatura. Verifique o console.");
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
		data: invoices,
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

	// Função para criar uma nova fatura

	// Mostrar loading
	if (loading) {
		return (
			<div className="flex-1 bg-white p-6">
				<div className="max-w-[1200px] mx-auto">
					<div className="flex items-center justify-center h-64">
						<div className="text-center">
							<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
							<p className="text-gray-600">Carregando faturas...</p>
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
									console.log("🔄 Recarregando faturas...");
									fetchInvoices();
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
						<h1 className="text-2xl font-semibold text-gray-900">Faturas</h1>
						{invoices.length > 0 && (
							<span className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded-full">
								{invoices.length} fatura{invoices.length !== 1 ? "s" : ""}
							</span>
						)}
					</div>
					<div className="flex items-center gap-2">
						<Button
							onClick={handleNewInvoice}
							className="bg-[--n-active] hover:bg-[--n-active]/90 text-white"
						>
							<Plus className="h-4 w-4 mr-2" />
							Nova Fatura
						</Button>
					</div>
				</div>

				{invoices.length === 0 ? (
					<div className="text-center py-12">
						<p className="text-gray-600 mb-4">Nenhuma fatura encontrada</p>
						<p className="text-sm text-gray-500 mb-6">
							Crie sua primeira fatura para começar
						</p>
						<Button
							onClick={handleNewInvoice}
							className="bg-[--n-active] hover:bg-[--n-active]/90 text-white"
						>
							<Plus className="h-4 w-4 mr-2" />
							Criar Primeira Fatura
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

			{/* Sheet para criação de nova fatura */}
			<CreateInvoiceSheet
				open={isCreateSheetOpen}
				onOpenChange={setIsCreateSheetOpen}
				onSubmit={handleCreateInvoice}
				loading={false}
			/>

			{/* Sheet para detalhes/edição de fatura */}
			<InvoiceDetailSheet
				open={isDetailSheetOpen}
				onOpenChange={handleCloseInvoiceDetails}
				invoice={selectedInvoice}
				customers={customers}
				onUpdate={handleUpdateInvoice}
				onDelete={handleDeleteInvoice}
				loading={loading}
			/>
		</div>
	);
}

export default InvoicesPage;
