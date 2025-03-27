import React, { useState, memo } from "react";
import { useNavigate } from "react-router-dom";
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

// Tipos para os planos
type BillingCycle = "monthly" | "quarterly" | "semiannual" | "annual";

type CurrencyType = "BRL" | "USD" | "EUR";

interface Plan {
	id: string;
	name: string;
	description: string;
	value: number;
	billingCycle: BillingCycle;
	currency: CurrencyType;
	features: string[];
	isActive: boolean;
	usersCount: number;
	createdAt: string;
}

// Dados mockados
const mockPlans: Plan[] = [
	{
		id: "PLAN1234567",
		name: "Plano Básico",
		description: "Acesso básico às funcionalidades",
		value: 29.9,
		billingCycle: "monthly",
		currency: "BRL",
		features: ["Faturas ilimitadas", "Até 5 clientes", "Suporte por e-mail"],
		isActive: true,
		usersCount: 23,
		createdAt: "15/01/2023",
	},
	{
		id: "PLAN7654321",
		name: "Plano Profissional",
		description: "Para profissionais e pequenas empresas",
		value: 59.9,
		billingCycle: "monthly",
		currency: "BRL",
		features: [
			"Faturas ilimitadas",
			"Clientes ilimitados",
			"Suporte prioritário",
			"Relatórios avançados",
		],
		isActive: true,
		usersCount: 56,
		createdAt: "10/03/2023",
	},
	{
		id: "PLAN9876543",
		name: "Plano Corporativo",
		description: "Solução completa para empresas",
		value: 149.9,
		billingCycle: "monthly",
		currency: "BRL",
		features: [
			"Todas as funcionalidades",
			"API acesso",
			"Gerenciamento de equipe",
			"Suporte 24/7",
		],
		isActive: true,
		usersCount: 12,
		createdAt: "22/05/2023",
	},
	{
		id: "PLAN5432109",
		name: "Plano Legacy",
		description: "Plano descontinuado",
		value: 19.9,
		billingCycle: "monthly",
		currency: "BRL",
		features: ["Recursos básicos"],
		isActive: false,
		usersCount: 5,
		createdAt: "01/11/2022",
	},
];

// Função para formatar o valor para moeda
const formatCurrency = (value: number, currency: CurrencyType): string => {
	switch (currency) {
		case "BRL":
			return `R$ ${value.toFixed(2).replace(".", ",")}`;
		case "USD":
			return `$ ${value.toFixed(2)}`;
		case "EUR":
			return `€ ${value.toFixed(2).replace(".", ",")}`;
		default:
			return `${value}`;
	}
};

// Função para traduzir o ciclo de cobrança
const translateBillingCycle = (cycle: BillingCycle): string => {
	switch (cycle) {
		case "monthly":
			return "Mensal";
		case "quarterly":
			return "Trimestral";
		case "semiannual":
			return "Semestral";
		case "annual":
			return "Anual";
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

export function PlansPage() {
	const navigate = useNavigate();

	// Estados para a tabela
	const [sorting, setSorting] = useState<SortingState>([]);
	const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
	const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
	const [rowSelection, setRowSelection] = useState({});

	// Definição das colunas
	const columns: ColumnDef<Plan>[] = [
		{
			accessorKey: "name",
			header: ({ column }) => (
				<div className="flex">
					<FilterInput column={column} placeholder="Nome" />
					<Button
						variant="ghost"
						onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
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
			accessorKey: "isActive",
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
				const isActive = row.getValue("isActive") as boolean;
				return (
					<span
						className={`px-2 py-1 rounded-md font-medium ${
							isActive
								? "bg-green-100 text-green-800"
								: "bg-gray-100 text-gray-800"
						}`}
					>
						{isActive ? "Ativo" : "Inativo"}
					</span>
				);
			},
		},
		{
			accessorKey: "currency",
			header: ({ column }) => (
				<div className="flex">
					<FilterInput column={column} placeholder="Moeda" />
					<Button
						variant="ghost"
						onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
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
						onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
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
						onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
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
						onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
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
				const plan = row.original;
				return (
					<div className="text-right flex justify-end gap-2">
						<Button
							variant="ghost"
							size="icon"
							onClick={(e) => {
								e.stopPropagation();
								navigate(`/plans/edit/${plan.id}`);
							}}
						>
							<Edit className="h-4 w-4" />
						</Button>
						<Button
							variant="ghost"
							size="icon"
							onClick={(e) => {
								e.stopPropagation();
								if (
									window.confirm("Tem certeza que deseja excluir este plano?")
								) {
									alert("Funcionalidade de excluir plano a implementar");
								}
							}}
							disabled={plan.usersCount > 0}
						>
							<Trash className="h-4 w-4" />
						</Button>
					</div>
				);
			},
		},
	];

	const table = useReactTable({
		data: mockPlans,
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

	// Função para criar um novo plano
	const handleNewPlan = () => {
		// Navegar para a página de criação (ainda não implementada)
		navigate("/plans/new");
	};

	const handleRowClick = (plan: Plan) => {
		navigate(`/plans/${plan.id}`);
	};

	return (
		<div className="flex-1 bg-white p-6">
			<div className="max-w-[1200px] mx-auto">
				<div className="flex items-center justify-between mb-8">
					<div className="flex items-center gap-2">
						<h1 className="text-2xl font-semibold">Planos</h1>
						<span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full">
							Beta
						</span>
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
										onClick={() => handleRowClick(row.original)}
										style={{ cursor: "pointer" }}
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
										Nenhum plano encontrado.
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

export default PlansPage;
