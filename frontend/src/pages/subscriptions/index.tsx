import React, { useState, memo } from "react";
import { useNavigate } from "react-router-dom";
import { Input } from "../../components/ui/input";
import { Plus, ArrowUpDown, MoreHorizontal, Columns2 } from "lucide-react";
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
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "../../components/ui/dropdown-menu";

// Tipos para as assinaturas
type SubscriptionStatus =
	| "active"
	| "inactive"
	| "paused"
	| "canceled"
	| "trial";

type RecurrencyType = "1 month" | "3 months" | "6 months" | "1 year";

interface Subscription {
	id: string;
	planName: string;
	value: number;
	status: SubscriptionStatus;
	client: string;
	startDate: string;
	recurrency: RecurrencyType;
}

// Dados mockados
const mockSubscriptions: Subscription[] = [
	{
		id: "SUB123456789",
		planName: "Plano Básico",
		value: 29.9,
		status: "active",
		client: "cassiano@autentique.com.br",
		startDate: "15 mar 2023",
		recurrency: "1 month",
	},
	{
		id: "SUB987654321",
		planName: "Plano Profissional",
		value: 59.9,
		status: "paused",
		client: "andre@exemplo.com",
		startDate: "10 jan 2023",
		recurrency: "3 months",
	},
	{
		id: "SUB456789123",
		planName: "Plano Corporativo",
		value: 149.9,
		status: "trial",
		client: "felipe@empresa.com.br",
		startDate: "01 abr 2023",
		recurrency: "1 month",
	},
	{
		id: "SUB789123456",
		planName: "Plano Premium",
		value: 99.9,
		status: "canceled",
		client: "chaline@negocio.com",
		startDate: "05 dez 2022",
		recurrency: "1 year",
	},
];

// Função para obter a cor de fundo baseada no status
const getStatusBgColor = (status: SubscriptionStatus): string => {
	switch (status) {
		case "active":
			return "bg-green-100 text-green-800";
		case "inactive":
			return "bg-gray-100 text-gray-800";
		case "paused":
			return "bg-yellow-100 text-yellow-800";
		case "canceled":
			return "bg-red-100 text-red-800";
		case "trial":
			return "bg-blue-100 text-blue-800";
		default:
			return "bg-gray-100 text-gray-800";
	}
};

// Função para traduzir o status
const translateStatus = (status: SubscriptionStatus): string => {
	switch (status) {
		case "active":
			return "Ativa";
		case "inactive":
			return "Inativa";
		case "paused":
			return "Pausada";
		case "canceled":
			return "Cancelada";
		case "trial":
			return "Período de Teste";
		default:
			return status;
	}
};

// Função para traduzir a recorrência
const translateRecurrency = (recurrency: RecurrencyType): string => {
	switch (recurrency) {
		case "1 month":
			return "1 mês";
		case "3 months":
			return "3 meses";
		case "6 months":
			return "6 meses";
		case "1 year":
			return "1 ano";
		default:
			return recurrency;
	}
};

// Função para formatar o valor para moeda brasileira
const formatCurrency = (value: number): string => {
	return `R$ ${value.toFixed(2).replace(".", ",")}`;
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
}

// Criando uma versão memorizada do componente
const FilterInput = memo(FilterInputComponent) as typeof FilterInputComponent;

export function SubscriptionsPage() {
	const navigate = useNavigate();

	// Estados para a tabela
	const [sorting, setSorting] = useState<SortingState>([]);
	const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
	const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
	const [rowSelection, setRowSelection] = useState({});

	// Definição das colunas
	const columns: ColumnDef<Subscription>[] = [
		{
			accessorKey: "client",
			header: ({ column }) => (
				<div className="flex">
					<FilterInput column={column} placeholder="Cliente" />
					<Button
						variant="ghost"
						onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
					>
						<ArrowUpDown className="h-4 w-4" />
					</Button>
				</div>
			),
			cell: ({ row }) => <div>{row.getValue("client")}</div>,
		},
		{
			accessorKey: "status",
			header: ({ column }) => (
				<div className="flex">
					<FilterInput column={column} placeholder="Status" />
					<Button
						variant="ghost"
						onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
					>
						<ArrowUpDown className="h-4 w-4" />
					</Button>
				</div>
			),
			cell: ({ row }) => {
				const status = row.getValue("status") as SubscriptionStatus;
				return (
					<span
						className={`px-2 py-1 rounded-md font-medium ${getStatusBgColor(
							status
						)}`}
					>
						{translateStatus(status)}
					</span>
				);
			},
		},
		{
			accessorKey: "planName",
			header: ({ column }) => (
				<div className="flex">
					<FilterInput column={column} placeholder="Plano" />
					<Button
						variant="ghost"
						onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
					>
						<ArrowUpDown className="h-4 w-4" />
					</Button>
				</div>
			),
			cell: ({ row }) => (
				<div className="font-medium">{row.getValue("planName")}</div>
			),
		},
		{
			accessorKey: "recurrency",
			header: ({ column }) => (
				<div className="flex">
					<FilterInput column={column} placeholder="Recorrência" />
					<Button
						variant="ghost"
						onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
					>
						<ArrowUpDown className="h-4 w-4" />
					</Button>
				</div>
			),
			cell: ({ row }) => {
				const recurrency = row.getValue("recurrency") as RecurrencyType;
				return <div>{translateRecurrency(recurrency)}</div>;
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
					<div className="text-right">
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<Button variant="ghost" className="h-8 w-8 p-0">
									<span className="sr-only">Abrir menu</span>
									<MoreHorizontal className="h-4 w-4" />
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent align="end">
								<DropdownMenuLabel>Ações</DropdownMenuLabel>
								<DropdownMenuItem
									onClick={() => navigator.clipboard.writeText(subscription.id)}
								>
									Copiar ID
								</DropdownMenuItem>
								<DropdownMenuSeparator />
								<DropdownMenuItem
									onClick={() => navigate(`/subscriptions/${subscription.id}`)}
								>
									Ver detalhes
								</DropdownMenuItem>
								<DropdownMenuItem
									onClick={() => {
										if (subscription.status === "active") {
											alert(
												"Funcionalidade de pausar assinatura a implementar"
											);
										} else if (subscription.status === "paused") {
											alert(
												"Funcionalidade de reativar assinatura a implementar"
											);
										}
									}}
								>
									{subscription.status === "active"
										? "Pausar assinatura"
										: subscription.status === "paused"
										? "Reativar assinatura"
										: "Gerenciar status"}
								</DropdownMenuItem>
							</DropdownMenuContent>
						</DropdownMenu>
					</div>
				);
			},
		},
	];

	const table = useReactTable({
		data: mockSubscriptions,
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
	const handleNewSubscription = () => {
		// Navegar para a página de criação (ainda não implementada)
		navigate("/subscriptions/new");
	};

	return (
		<div className="flex-1 bg-white p-6">
			<div className="max-w-[1200px] mx-auto">
				<div className="flex items-center justify-between mb-8">
					<div className="flex items-center gap-2">
						<h1 className="text-2xl font-semibold">Assinaturas</h1>
						<span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full">
							Beta
						</span>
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
										className={`hover:bg-gray-50 ${index === 0 ? "pt-4" : ""}`}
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
										Nenhuma assinatura encontrada.
									</TableCell>
								</TableRow>
							)}
						</TableBody>
					</Table>
				</div>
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
		</div>
	);
}

export default SubscriptionsPage;
