import React, { useState, memo, useEffect } from "react";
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

// Tipos para as faturas
type InvoiceStatus = "paid" | "pending" | "cancelled" | "overdue";

interface Invoice {
	id: string;
	value: number;
	status: InvoiceStatus;
	client: string;
	date: string;
}

// Dados mockados
const mockInvoices: Invoice[] = [
	{
		id: "BFNC7JKWEMNY56246",
		value: 99.0,
		status: "paid",
		client: "cassiano@autentique.com.br",
		date: "12 jun 2019 13:32",
	},
	{
		id: "BFNC7JKWEMNY56246",
		value: 99.0,
		status: "pending",
		client: "cassiano@autentique.com.br",
		date: "12 jun 2019 13:32",
	},
	{
		id: "BFNC7JKWEMNY56246",
		value: 99.0,
		status: "cancelled",
		client: "cassiano@autentique.com.br",
		date: "11 jun 2019 13:32",
	},
	{
		id: "BFNC7JKWEMNY56246",
		value: 90.0,
		status: "overdue",
		client: "cassiano@autentique.com.br",
		date: "12 jun 2019 13:32",
	},
];

// Função para obter a cor de fundo baseada no status
const getStatusBgColor = (status: InvoiceStatus): string => {
	switch (status) {
		case "paid":
			return "bg-green-100 text-green-800";
		case "pending":
			return "bg-yellow-100 text-yellow-800";
		case "cancelled":
			return "bg-gray-100 text-gray-800";
		case "overdue":
			return "bg-red-100 text-red-800";
		default:
			return "bg-gray-100 text-gray-800";
	}
};

// Função para formatar o valor para moeda brasileira
const formatCurrency = (value: number): string => {
	return `R$ ${value.toFixed(2).replace(".", ",")}`;
};

// Componente de filtro memorizado para evitar re-renderizações
interface FilterInputProps {
	column: Column<Invoice, unknown>;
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
	const navigate = useNavigate();

	// Estados para a tabela
	const [sorting, setSorting] = useState<SortingState>([]);
	const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
	const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
	const [rowSelection, setRowSelection] = useState({});

	// Definição das colunas
	const columns: ColumnDef<Invoice>[] = [
		{
			accessorKey: "value",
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
			cell: ({ row }) => (
				<div className="font-medium">
					{formatCurrency(row.getValue("value"))}
				</div>
			),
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
			accessorKey: "client",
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
			cell: ({ row }) => <div>{row.getValue("client")}</div>,
		},
		{
			accessorKey: "id",
			header: ({ column }) => (
				<div className="flex">
					<FilterInput column={column} placeholder="ID" />
					<Button
						variant="ghost"
						onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
						className="w-2"
					>
						<ArrowUpDown className="h-4 w-4" />
					</Button>
				</div>
			),
			cell: ({ row }) => <div>{row.getValue("id")}</div>,
		},
		{
			accessorKey: "date",
			header: ({ column }) => (
				<div className="flex">
					<FilterInput column={column} placeholder="Data" />
					<Button
						variant="ghost"
						onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
						className="w-2"
					>
						<ArrowUpDown className="h-4 w-4" />
					</Button>
				</div>
			),
			cell: ({ row }) => <div>{row.getValue("date")}</div>,
		},
		{
			id: "actions",
			enableHiding: false,
			header: () => (
				<div className="text-right">
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button variant="ghost" className="h-8 w-8 p-0">
								<Columns2 className="h-5 w-5 hover:cursor-pointer " />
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
									onClick={() => navigator.clipboard.writeText(invoice.id)}
								>
									Copiar ID da fatura
								</DropdownMenuItem>
								<DropdownMenuSeparator />
								<DropdownMenuItem
									onClick={() => navigate(`/invoices/${invoice.id}`)}
								>
									Ver detalhes da fatura
								</DropdownMenuItem>
								<DropdownMenuItem
									onClick={() => navigate(`/customers/${invoice.client}`)}
								>
									Ver cliente
								</DropdownMenuItem>
							</DropdownMenuContent>
						</DropdownMenu>
					</div>
				);
			},
		},
	];

	const table = useReactTable({
		data: mockInvoices,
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

	const handleCreateInvoice = () => {
		navigate("/invoices/new");
	};

	return (
		<div className="flex bg-white p-6">
			<div className=" mx-auto">
				<div className="flex items-center justify-between mb-8">
					<div>
						<h1 className="text-2xl font-semibold">Faturas</h1>
					</div>
					<div className="flex items-center gap-2">
						<Button
							onClick={handleCreateInvoice}
							className="bg-blue-600 hover:bg-blue-700 text-white"
						>
							<Plus className="h-4 w-4 mr-2" />
							Nova Fatura
						</Button>
					</div>
				</div>

				<div className="rounded-md border-none">
					<Table className="mt-4">
						<TableHeader className="border-b-1 border-b-gray-100  pb-4">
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
										Nenhum resultado encontrado.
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

export default InvoicesPage;
