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
	DropdownMenuContent,
	DropdownMenuTrigger,
} from "../../components/ui/dropdown-menu";
import { usePlans } from "../../hooks/usePlans";
import { Product } from "../../types";
import CreatePlanSheet from "./CreatePlanSheet";
import { PlanDetailSheet } from "./PlanDetailSheet";

// Tipos adaptados baseados no backend Product
type BillingCycle = "monthly" | "yearly" | "one-time";
type CurrencyType = "BRL" | "USD" | "EUR";
type PaymentMethod = "cartao" | "boleto" | "pix";

// Interface adaptada para usar os dados do Product do backend
interface Plan {
	id: string;
	name: string;
	description: string;
	price: number;
	billingCycle: BillingCycle;
	currency: CurrencyType;
	paymentMethod: PaymentMethod;
	gateway: string;
	createdAt: string;
	updatedAt: string;
}

// Função para mapear Product para Plan (memoizada)
const mapProductToPlan = (product: Product): Plan => {
	// Debug: Log do valor price recebido da API
	console.log("🔍 Debug - Product price:", {
		raw: product.price,
		type: typeof product.price,
		value: product.price,
		isNaN: isNaN(Number(product.price)),
		converted: Number(product.price),
	});

	// Garantir que price seja um número válido
	// Campos decimal do PostgreSQL podem vir como string
	let price: number;
	if (typeof product.price === "string") {
		price = parseFloat(product.price);
	} else if (typeof product.price === "number") {
		price = product.price;
	} else {
		console.error(
			"🚨 Price com tipo inesperado:",
			typeof product.price,
			product.price
		);
		price = 0;
	}

	return {
		id: product.id,
		name: product.name,
		description: product.description || "",
		price: isNaN(price) ? 0 : price, // Valor padrão 0 se inválido
		billingCycle: product.billingCycle as BillingCycle,
		currency: product.currency as CurrencyType,
		paymentMethod: product.paymentMethod as PaymentMethod,
		gateway: product.gateway,
		createdAt: new Date(product.createdAt).toLocaleDateString("pt-BR"),
		updatedAt: new Date(product.updatedAt).toLocaleDateString("pt-BR"),
	};
};

// Função para formatar o valor para moeda
const formatCurrency = (
	value: number | string,
	currency: CurrencyType
): string => {
	console.log("💰 Debug formatCurrency:", {
		value,
		type: typeof value,
		currency,
	});

	const numValue = typeof value === "string" ? parseFloat(value) : value;
	if (isNaN(numValue) || numValue === null || numValue === undefined) {
		console.warn("⚠️ Valor inválido para formatação de moeda:", {
			original: value,
			converted: numValue,
			type: typeof value,
			currency,
		});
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

// Função para traduzir o ciclo de cobrança
const translateBillingCycle = (cycle: BillingCycle): string => {
	switch (cycle) {
		case "monthly":
			return "Mensal";
		case "yearly":
			return "Anual";
		case "one-time":
			return "Único";
		default:
			return cycle;
	}
};

// Componente de filtro memorizado para evitar re-renderizações
interface FilterInputProps<T> {
	column: Column<T, unknown>;
	placeholder: string;
}

function FilterInputComponent<T>({ column, placeholder }: FilterInputProps<T>) {
	const [value, setValue] = useState<string>(
		(column.getFilterValue() as string) ?? ""
	);

	const handleKeyDown = useCallback(
		(e: React.KeyboardEvent<HTMLInputElement>) => {
			if (e.key === "Enter") {
				column.setFilterValue(value);
			}
		},
		[value, column]
	);

	const handleBlur = useCallback(() => {
		column.setFilterValue(value);
	}, [value, column]);

	const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
		setValue(e.target.value);
	}, []);

	return (
		<Input
			placeholder={placeholder}
			value={value}
			onChange={handleChange}
			onKeyDown={handleKeyDown}
			onBlur={handleBlur}
			className="text-sm"
		/>
	);
}

const FilterInput = memo(FilterInputComponent) as typeof FilterInputComponent;

export function PlansPage() {
	// Hook para buscar produtos/planos
	const {
		plans: products,
		loading,
		error,
		fetchPlans,
		deletePlan,
		updatePlan,
	} = usePlans();

	// Estados para a tabela
	const [sorting, setSorting] = useState<SortingState>([]);
	const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
	const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
	const [rowSelection, setRowSelection] = useState({});

	// Estado para o sheet de criação
	const [isCreateSheetOpen, setIsCreateSheetOpen] = useState(false);

	// Estado para o sheet de detalhes
	const [isDetailSheetOpen, setIsDetailSheetOpen] = useState(false);
	const [selectedPlan, setSelectedPlan] = useState<Product | null>(null);

	// Mapear produtos para planos usando useMemo para evitar recriação desnecessária
	const plans: Plan[] = useMemo(() => {
		if (!products || !Array.isArray(products)) {
			return [];
		}
		return products.map(mapProductToPlan);
	}, [products]);

	// Log uma única vez quando os dados mudarem
	useEffect(() => {
		if (error) {
			console.error("❌ PlansPage - Erro ao carregar produtos:", error);
		}
	}, [error]);

	// Callbacks para ações
	const handleNewPlan = useCallback(() => {
		setIsCreateSheetOpen(true);
	}, []);

	// Função para abrir detalhes do plano
	const handlePlanDetails = useCallback((product: Product) => {
		setSelectedPlan(product);
		setIsDetailSheetOpen(true);
	}, []);

	// Função para fechar sheet de detalhes
	const handleClosePlanDetails = useCallback(() => {
		setIsDetailSheetOpen(false);
		setSelectedPlan(null);
	}, []);

	// Função para editar plano
	const handleEditPlan = useCallback(
		(planId: string) => {
			const product = products?.find((p) => p.id === planId);
			if (product) {
				handlePlanDetails(product);
			}
		},
		[products, handlePlanDetails]
	);

	// Função para atualizar plano
	const handleUpdatePlan = useCallback(
		async (id: string, data: Partial<Product>) => {
			try {
				await updatePlan(id, data);
				console.log("✅ Plano atualizado com sucesso");
			} catch (err) {
				console.error("❌ Erro ao atualizar plano:", err);
				alert("Erro ao atualizar plano. Verifique o console.");
			}
		},
		[updatePlan]
	);

	// Função para deletar plano
	const handleDeletePlan = useCallback(
		async (id: string) => {
			try {
				await deletePlan(id);
				console.log("✅ Plano excluído com sucesso");
				// Fechar sheet se o plano excluído estiver sendo visualizado
				if (selectedPlan?.id === id) {
					handleClosePlanDetails();
				}
			} catch (err) {
				console.error("❌ Erro ao excluir plano:", err);
				alert("Erro ao excluir plano. Verifique o console.");
			}
		},
		[deletePlan, selectedPlan, handleClosePlanDetails]
	);

	const handleRowClick = useCallback(
		(plan: Plan) => {
			const product = products?.find((p) => p.id === plan.id);
			if (product) {
				handlePlanDetails(product);
			}
		},
		[products, handlePlanDetails]
	);

	const handleRetry = useCallback(() => {
		console.log("🔄 Recarregando produtos...");
		fetchPlans();
	}, [fetchPlans]);

	// Definição das colunas usando useMemo
	const columns: ColumnDef<Plan>[] = useMemo(
		() => [
			{
				accessorKey: "name",
				header: ({ column }) => (
					<div className="flex">
						<FilterInput column={column} placeholder="Nome" />
						<Button
							variant="ghost"
							onClick={() =>
								column.toggleSorting(column.getIsSorted() === "asc")
							}
						>
							<ArrowUpDown className="h-4 w-4" />
						</Button>
					</div>
				),
				cell: ({ row }) => (
					<div className="font-medium">{row.getValue("name")}</div>
				),
			},
			{
				accessorKey: "price",
				header: ({ column }) => (
					<div className="flex">
						<FilterInput column={column} placeholder="Preço" />
						<Button
							variant="ghost"
							onClick={() =>
								column.toggleSorting(column.getIsSorted() === "asc")
							}
						>
							<ArrowUpDown className="h-4 w-4" />
						</Button>
					</div>
				),
				cell: ({ row }) => {
					const plan = row.original;
					const formattedValue = formatCurrency(plan.price, plan.currency);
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
				accessorKey: "paymentMethod",
				header: ({ column }) => (
					<div className="flex">
						<FilterInput column={column} placeholder="Forma de Pagamento" />
						<Button
							variant="ghost"
							onClick={() =>
								column.toggleSorting(column.getIsSorted() === "asc")
							}
						>
							<ArrowUpDown className="h-4 w-4" />
						</Button>
					</div>
				),
				cell: ({ row }) => {
					const paymentMethod = row.getValue("paymentMethod") as PaymentMethod;
					const formatPayment = (method: PaymentMethod) => {
						switch (method) {
							case "cartao":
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
				accessorKey: "currency",
				header: ({ column }) => (
					<div className="flex">
						<FilterInput column={column} placeholder="Moeda" />
						<Button
							variant="ghost"
							onClick={() =>
								column.toggleSorting(column.getIsSorted() === "asc")
							}
						>
							<ArrowUpDown className="h-4 w-4" />
						</Button>
					</div>
				),
				cell: ({ row }) => {
					const currency = row.getValue("currency") as CurrencyType;
					return <div>{currency}</div>;
				},
			},
			{
				accessorKey: "billingCycle",
				header: ({ column }) => (
					<div className="flex">
						<FilterInput column={column} placeholder="Recorrência" />
						<Button
							variant="ghost"
							onClick={() =>
								column.toggleSorting(column.getIsSorted() === "asc")
							}
						>
							<ArrowUpDown className="h-4 w-4" />
						</Button>
					</div>
				),
				cell: ({ row }) => (
					<div>{translateBillingCycle(row.getValue("billingCycle"))}</div>
				),
			},
			{
				accessorKey: "id",
				header: ({ column }) => (
					<div className="flex">
						<FilterInput column={column} placeholder="ID" />
						<Button
							variant="ghost"
							onClick={() =>
								column.toggleSorting(column.getIsSorted() === "asc")
							}
						>
							<ArrowUpDown className="h-4 w-4" />
						</Button>
					</div>
				),
				cell: ({ row }) => <div>{row.getValue("id")}</div>,
			},
			{
				accessorKey: "createdAt",
				header: ({ column }) => (
					<div className="flex">
						<FilterInput column={column} placeholder="Data de criação" />
						<Button
							variant="ghost"
							onClick={() =>
								column.toggleSorting(column.getIsSorted() === "asc")
							}
						>
							<ArrowUpDown className="h-4 w-4" />
						</Button>
					</div>
				),
				cell: ({ row }) => <div>{row.getValue("createdAt")}</div>,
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
								{/* Conteúdo será preenchido pelo table */}
							</DropdownMenuContent>
						</DropdownMenu>
					</div>
				),
				cell: ({ row }) => {
					const plan = row.original;
					return (
						<div className="text-right flex justify-end gap-2">
							<Button
								variant="ghost"
								size="icon"
								onClick={(e) => {
									e.stopPropagation();
									handleEditPlan(plan.id);
								}}
							>
								<Edit className="h-4 w-4" />
							</Button>
							<Button
								variant="ghost"
								size="icon"
								onClick={async (e) => {
									e.stopPropagation();
									if (
										window.confirm("Tem certeza que deseja excluir este plano?")
									) {
										await handleDeletePlan(plan.id);
									}
								}}
							>
								<Trash className="h-4 w-4" />
							</Button>
						</div>
					);
				},
			},
		],
		[handleEditPlan, handleDeletePlan]
	);

	const table = useReactTable({
		data: plans,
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

	// Mostrar loading
	if (loading) {
		return (
			<div className="flex-1 bg-white p-6">
				<div className="max-w-[1200px] mx-auto">
					<div className="flex items-center justify-center h-64">
						<div className="text-center">
							<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
							<p className="text-gray-600">Carregando produtos...</p>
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
							<Button onClick={handleRetry} variant="outline">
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
						<h1 className="text-2xl font-semibold">Planos</h1>
						<span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full">
							Beta
						</span>
						{plans.length > 0 && (
							<span className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded-full">
								{plans.length} produto{plans.length !== 1 ? "s" : ""}
							</span>
						)}
					</div>
					<div className="flex items-center gap-2">
						<Button
							onClick={handleNewPlan}
							className="bg-[--n-active] hover:bg-[--n-active]/90 text-white"
						>
							<Plus className="h-4 w-4 mr-2" />
							Novo Plano
						</Button>
					</div>
				</div>

				{plans.length === 0 ? (
					<div className="text-center py-12">
						<p className="text-gray-600 mb-4">Nenhum produto encontrado</p>
						<p className="text-sm text-gray-500 mb-6">
							Crie seu primeiro produto para começar
						</p>
						<Button
							onClick={handleNewPlan}
							className="bg-[--n-active] hover:bg-[--n-active]/90 text-white"
						>
							<Plus className="h-4 w-4 mr-2" />
							Criar Primeiro Produto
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
											className={`hover:bg-gray-50 cursor-pointer ${
												index === 0 ? "pt-4" : ""
											}`}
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

						{/* Dropdown menu content removido - será implementado diretamente no header se necessário */}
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

			{/* Sheet para criação de novo plano */}
			<CreatePlanSheet
				open={isCreateSheetOpen}
				onOpenChange={setIsCreateSheetOpen}
			/>

			{/* Sheet para detalhes/edição do plano */}
			<PlanDetailSheet
				open={isDetailSheetOpen}
				onOpenChange={handleClosePlanDetails}
				plan={selectedPlan}
				onUpdate={handleUpdatePlan}
				onDelete={handleDeletePlan}
				loading={loading}
			/>
		</div>
	);
}

export default PlansPage;
