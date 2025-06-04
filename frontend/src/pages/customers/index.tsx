import React, { useState, memo, useEffect, useMemo, useCallback } from "react";
import { Input } from "../../components/ui/input";
import { Plus, ArrowUpDown, Columns2, Eye, Trash } from "lucide-react";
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
import { useCustomers } from "../../hooks/useCustomers";
import { Customer as BackendCustomer } from "../../types";
import CreateCustomerSheet from "./CreateCustomerSheet";
import CustomerDetailSheet from "./CustomerDetailSheet";
import {
	CreateCustomerDTO,
	UpdateCustomerDTO,
} from "../../services/customerService";

// Tipos adaptados baseados no backend Customer
interface CustomerDisplay {
	id: string;
	name: string;
	email: string;
	phone?: string;
	taxId: string;
	taxIdType: string;
	country: string;
	createdAt: string;
	updatedAt: string;
}

// Mapear customer do backend para display
const mapCustomerToDisplay = (customer: BackendCustomer): CustomerDisplay => {
	// Função auxiliar para converter data
	const formatDateSafely = (date: Date | string | undefined): string => {
		if (!date) return new Date().toISOString();
		try {
			return new Date(date).toISOString();
		} catch {
			return new Date().toISOString();
		}
	};

	return {
		id: customer.id || "",
		name: customer.name || "",
		email: customer.email || "",
		phone: customer.phone || "",
		taxId: customer.taxId || "",
		taxIdType: customer.taxIdType || "",
		country: customer.country || "",
		createdAt: formatDateSafely(customer.created_at),
		updatedAt: formatDateSafely(customer.updated_at),
	};
};

// Função para formatar a data
const formatDate = (dateString: string): string => {
	try {
		return new Date(dateString).toLocaleDateString("pt-BR");
	} catch {
		return "Data inválida";
	}
};

// Função para formatar o tipo de documento
const formatDocType = (docType: string): string => {
	const types: Record<string, string> = {
		cpf: "CPF",
		cnpj: "CNPJ",
		passport: "Passaporte",
	};
	return types[docType.toLowerCase()] || docType.toUpperCase();
};

// Função para formatar o país
const formatCountry = (countryCode: string): string => {
	const countries: Record<string, string> = {
		BR: "Brasil",
		US: "Estados Unidos",
		AR: "Argentina",
		UY: "Uruguai",
		PY: "Paraguai",
		CL: "Chile",
		PE: "Peru",
		CO: "Colômbia",
		VE: "Venezuela",
		EC: "Equador",
		BO: "Bolívia",
		MX: "México",
		PT: "Portugal",
		ES: "Espanha",
	};
	return countries[countryCode] || countryCode;
};

// Componente de filtro memorizado para evitar re-renderizações
interface FilterInputProps {
	column: Column<CustomerDisplay, unknown>;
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

export function CustomersPage() {
	// Hook para buscar customers
	const {
		customers: backendCustomers,
		loading,
		error,
		fetchCustomers,
		deleteCustomer,
		createCustomerFromDTO,
		updateCustomerFromDTO,
		getCustomer,
	} = useCustomers();

	// Estados para a tabela
	const [sorting, setSorting] = useState<SortingState>([]);
	const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
	const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
	const [rowSelection, setRowSelection] = useState({});

	// Estado para o sheet de criação
	const [isCreateSheetOpen, setIsCreateSheetOpen] = useState(false);

	// Estado para o sheet de detalhes
	const [isDetailSheetOpen, setIsDetailSheetOpen] = useState(false);
	const [selectedCustomer, setSelectedCustomer] =
		useState<BackendCustomer | null>(null);

	// Mapear customers para display usando useMemo para evitar recriação desnecessária
	const customers: CustomerDisplay[] = useMemo(() => {
		if (!backendCustomers || !Array.isArray(backendCustomers)) {
			return [];
		}
		try {
			return backendCustomers.map(mapCustomerToDisplay);
		} catch (error) {
			console.error("❌ Erro ao mapear customers:", error);
			return [];
		}
	}, [backendCustomers]);

	// Log uma única vez quando os dados mudarem
	useEffect(() => {
		if (error) {
			console.error("❌ CustomersPage - Erro ao carregar clientes:", error);
		}
	}, [error]);

	// Callbacks para ações
	const handleNewCustomer = useCallback(() => {
		setIsCreateSheetOpen(true);
	}, []);

	const handleCreateCustomer = useCallback(
		async (customerData: CreateCustomerDTO) => {
			try {
				console.log("🆕 Criando novo cliente:", customerData);
				await createCustomerFromDTO(customerData);
				console.log("✅ Cliente criado com sucesso!");
				setIsCreateSheetOpen(false);
				// Atualizar a lista de clientes
				await fetchCustomers();
			} catch (error) {
				console.error("❌ Erro ao criar cliente:", error);
				alert("Erro ao criar cliente. Verifique os dados e tente novamente.");
			}
		},
		[createCustomerFromDTO, fetchCustomers]
	);

	const handleViewCustomer = useCallback(
		async (customerId: string) => {
			try {
				console.log("👁️ Visualizando cliente:", customerId);
				const customer = await getCustomer(customerId);
				setSelectedCustomer(customer);
				setIsDetailSheetOpen(true);
			} catch (error) {
				console.error("❌ Erro ao buscar cliente:", error);
				alert("Erro ao carregar dados do cliente.");
			}
		},
		[getCustomer]
	);

	const handleUpdateCustomer = useCallback(
		async (customerId: string, customerData: UpdateCustomerDTO) => {
			try {
				console.log("✏️ Atualizando cliente:", customerId, customerData);
				await updateCustomerFromDTO(customerId, customerData);
				console.log("✅ Cliente atualizado com sucesso!");
				// Atualizar a lista de clientes
				await fetchCustomers();
				// Atualizar o cliente selecionado
				const updatedCustomer = await getCustomer(customerId);
				setSelectedCustomer(updatedCustomer);
			} catch (error) {
				console.error("❌ Erro ao atualizar cliente:", error);
				alert(
					"Erro ao atualizar cliente. Verifique os dados e tente novamente."
				);
			}
		},
		[updateCustomerFromDTO, fetchCustomers, getCustomer]
	);

	const handleDeleteCustomer = useCallback(
		async (customerId: string) => {
			try {
				console.log("🗑️ Excluindo cliente:", customerId);
				await deleteCustomer(customerId);
				console.log("✅ Cliente excluído com sucesso");
				// Fechar o sheet se o cliente excluído estiver aberto
				if (selectedCustomer?.id === customerId) {
					setIsDetailSheetOpen(false);
					setSelectedCustomer(null);
				}
				// Atualizar a lista de clientes
				await fetchCustomers();
			} catch (error) {
				console.error("❌ Erro ao excluir cliente:", error);
				alert("Erro ao excluir cliente. Verifique o console.");
			}
		},
		[deleteCustomer, fetchCustomers, selectedCustomer]
	);

	// Definição das colunas
	const columns: ColumnDef<CustomerDisplay>[] = [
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
			accessorKey: "email",
			header: ({ column }) => (
				<div className="flex">
					<FilterInput column={column} placeholder="Email" />
					<Button
						variant="ghost"
						onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
					>
						<ArrowUpDown className="h-4 w-4" />
					</Button>
				</div>
			),
			cell: ({ row }) => (
				<div className="lowercase">{row.getValue("email")}</div>
			),
		},
		{
			accessorKey: "phone",
			header: ({ column }) => (
				<div className="flex">
					<FilterInput column={column} placeholder="Telefone" />
					<Button
						variant="ghost"
						onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
					>
						<ArrowUpDown className="h-4 w-4" />
					</Button>
				</div>
			),
			cell: ({ row }) => {
				const phone = row.getValue("phone") as string;
				return <div>{phone || "-"}</div>;
			},
		},
		{
			accessorKey: "taxId",
			header: ({ column }) => (
				<div className="flex">
					<FilterInput column={column} placeholder="Documento" />
					<Button
						variant="ghost"
						onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
					>
						<ArrowUpDown className="h-4 w-4" />
					</Button>
				</div>
			),
			cell: ({ row }) => {
				const taxId = row.getValue("taxId") as string;
				const taxIdType = row.original.taxIdType;
				return (
					<div className="font-mono">
						{taxId} ({formatDocType(taxIdType)})
					</div>
				);
			},
		},
		{
			accessorKey: "country",
			header: ({ column }) => (
				<div className="flex">
					<FilterInput column={column} placeholder="País" />
					<Button
						variant="ghost"
						onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
					>
						<ArrowUpDown className="h-4 w-4" />
					</Button>
				</div>
			),
			cell: ({ row }) => {
				const countryCode = row.getValue("country") as string;
				return <div>{formatCountry(countryCode)}</div>;
			},
		},
		{
			accessorKey: "createdAt",
			header: ({ column }) => (
				<div className="flex">
					<span className="text-sm">Data de Criação</span>
					<Button
						variant="ghost"
						onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
					>
						<ArrowUpDown className="h-4 w-4" />
					</Button>
				</div>
			),
			cell: ({ row }) => {
				const date = row.getValue("createdAt") as string;
				return <div className="text-sm">{formatDate(date)}</div>;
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
				const customer = row.original;

				return (
					<div className="flex items-center justify-end gap-2">
						<Button
							variant="ghost"
							size="icon"
							onClick={(e) => {
								e.stopPropagation();
								handleViewCustomer(customer.id);
							}}
							title="Visualizar cliente"
						>
							<Eye className="h-4 w-4" />
						</Button>
						<Button
							variant="ghost"
							size="icon"
							onClick={async (e) => {
								e.stopPropagation();
								if (
									window.confirm("Tem certeza que deseja excluir este cliente?")
								) {
									await handleDeleteCustomer(customer.id);
								}
							}}
							title="Excluir cliente"
						>
							<Trash className="h-4 w-4" />
						</Button>
					</div>
				);
			},
		},
	];

	const table = useReactTable({
		data: customers,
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
							<p className="text-gray-600">Carregando clientes...</p>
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
									console.log("🔄 Recarregando clientes...");
									fetchCustomers();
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
						<h1 className="text-2xl font-semibold text-gray-900">Clientes</h1>
						{customers.length > 0 && (
							<span className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded-full">
								{customers.length} cliente{customers.length !== 1 ? "s" : ""}
							</span>
						)}
					</div>
					<div className="flex items-center gap-2">
						<Button
							onClick={handleNewCustomer}
							className="bg-[--n-active] hover:bg-[--n-active]/90 text-white"
						>
							<Plus className="h-4 w-4 mr-2" />
							Novo Cliente
						</Button>
					</div>
				</div>

				{customers.length === 0 ? (
					<div className="text-center py-12">
						<p className="text-gray-600 mb-4">Nenhum cliente encontrado</p>
						<p className="text-sm text-gray-500 mb-6">
							Crie seu primeiro cliente para começar
						</p>
						<Button
							onClick={handleNewCustomer}
							className="bg-[--n-active] hover:bg-[--n-active]/90 text-white"
						>
							<Plus className="h-4 w-4 mr-2" />
							Criar Primeiro Cliente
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
											}`}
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

			{/* Sheet para criação de novo cliente */}
			<CreateCustomerSheet
				open={isCreateSheetOpen}
				onOpenChange={setIsCreateSheetOpen}
				onSubmit={handleCreateCustomer}
				loading={false}
			/>

			{/* Sheet para detalhes do cliente */}
			<CustomerDetailSheet
				open={isDetailSheetOpen}
				onOpenChange={setIsDetailSheetOpen}
				customer={selectedCustomer}
				onUpdate={handleUpdateCustomer}
				onDelete={handleDeleteCustomer}
				loading={false}
			/>
		</div>
	);
}

export default CustomersPage;
