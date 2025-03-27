import React, { useState, memo, useEffect } from "react";
import { Input } from "../../components/ui/input";
import {
	Plus,
	ArrowUpDown,
	MoreHorizontal,
	Columns2,
	Edit,
	Trash,
	Save,
} from "lucide-react";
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
import {
	Sheet,
	SheetContent,
	SheetHeader,
	SheetTitle,
	SheetFooter,
	SheetClose,
} from "../../components/ui/sheet";
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "../../components/ui/tabs";
import { Card, CardContent } from "../../components/ui/card";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "../../components/ui/form";
import { useCustomers } from "../../hooks/useCustomers";

// Esquema de validação do formulário
const formSchema = z.object({
	name: z
		.string()
		.min(2, { message: "O nome deve ter pelo menos 2 caracteres" }),
	email: z.string().email({ message: "Email inválido" }),
	phone: z
		.string()
		.min(8, { message: "Telefone inválido" })
		.optional()
		.or(z.literal("")),
	document: z.string().min(1, { message: "Documento é obrigatório" }),
	docType: z.string().min(1, { message: "Tipo de documento é obrigatório" }),
	country: z.string().min(1, { message: "País é obrigatório" }),
});

type FormValues = z.infer<typeof formSchema>;

// Tipos para os clientes
interface Customer {
	id: string;
	name: string;
	email: string;
	phone: string;
	document: string;
	docType: string;
	country: string;
	createdAt: string;
}

// Tipo para a criação/atualização de clientes
type CustomerData = Omit<Customer, "id" | "createdAt">;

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

export function CustomersPage() {
	const {
		customers,
		loading,
		error,
		getCustomer,
		createCustomer,
		updateCustomer,
		deleteCustomer,
	} = useCustomers();

	// Estados para a tabela
	const [sorting, setSorting] = useState<SortingState>([]);
	const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
	const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
	const [rowSelection, setRowSelection] = useState({});

	// Estados para o modal de detalhes/edição
	const [isDetailOpen, setIsDetailOpen] = useState(false);
	const [isNewOpen, setIsNewOpen] = useState(false);
	const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
		null
	);
	const [isEditing, setIsEditing] = useState(false);
	const [activeTab, setActiveTab] = useState("details");
	const [customerLoading, setCustomerLoading] = useState(false);

	// Formulário para criar/editar cliente
	const form = useForm<FormValues>({
		resolver: zodResolver(formSchema),
		defaultValues: {
			name: "",
			email: "",
			phone: "",
			document: "",
			docType: "CPF",
			country: "Brasil",
		},
	});

	// Buscar cliente específico
	const fetchCustomer = async (id: string) => {
		try {
			setCustomerLoading(true);
			const data = await getCustomer(id);
			setSelectedCustomer(data);
			if (isEditing) {
				form.reset({
					name: data.name,
					email: data.email,
					phone: data.phone || "",
					document: data.document || "",
					docType: data.docType || "",
					country: data.country || "",
				});
			}
		} catch (error) {
			console.error("Erro ao carregar cliente:", error);
		} finally {
			setCustomerLoading(false);
		}
	};

	// Resetar formulário quando abrir o modal de novo cliente
	useEffect(() => {
		if (isNewOpen) {
			form.reset({
				name: "",
				email: "",
				phone: "",
				document: "",
				docType: "CPF",
				country: "Brasil",
			});
		}
	}, [isNewOpen, form]);

	// Carregar dados do cliente quando mudar de cliente selecionado
	useEffect(() => {
		if (selectedCustomer?.id && isDetailOpen) {
			fetchCustomer(selectedCustomer.id);
		}
	}, [selectedCustomer?.id, isDetailOpen]);

	// Funções para manipular cliente
	const handleCreateCustomer = async (data: FormValues) => {
		try {
			// Garantir que phone nunca seja undefined para compatibilidade com o tipo Customer
			const customerData = {
				...data,
				phone: data.phone || "",
			};

			await createCustomer(customerData as CustomerData);
			setIsNewOpen(false);
			// Recarregar lista de clientes acontece automaticamente pelo hook useCustomers
		} catch (error) {
			console.error("Erro ao criar cliente:", error);
		}
	};

	const handleUpdateCustomer = async (data: FormValues) => {
		try {
			if (selectedCustomer?.id) {
				// Garantir que phone nunca seja undefined para compatibilidade com o tipo Customer
				const customerData = {
					...data,
					phone: data.phone || "",
				};

				await updateCustomer(selectedCustomer.id, customerData as CustomerData);
				setIsEditing(false);
				fetchCustomer(selectedCustomer.id);
			}
		} catch (error) {
			console.error("Erro ao atualizar cliente:", error);
		}
	};

	const handleDeleteCustomer = async () => {
		try {
			if (
				selectedCustomer?.id &&
				window.confirm("Tem certeza que deseja excluir este cliente?")
			) {
				await deleteCustomer(selectedCustomer.id);
				setIsDetailOpen(false);
				// Recarregar lista de clientes acontece automaticamente pelo hook useCustomers
			}
		} catch (error) {
			console.error("Erro ao excluir cliente:", error);
		}
	};

	const handleOpenDetails = (customer: Customer) => {
		setSelectedCustomer(customer);
		setIsEditing(false);
		setActiveTab("details");
		setIsDetailOpen(true);
	};

	const handleEditCustomer = () => {
		if (selectedCustomer) {
			form.reset({
				name: selectedCustomer.name,
				email: selectedCustomer.email,
				phone: selectedCustomer.phone || "",
				document: selectedCustomer.document || "",
				docType: selectedCustomer.docType || "",
				country: selectedCustomer.country || "",
			});
			setIsEditing(true);
		}
	};

	// Definição das colunas
	const columns: ColumnDef<Customer>[] = [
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
				<div className="font-medium">{row.getValue("name") || "---"}</div>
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
			cell: ({ row }) => <div>{row.getValue("email")}</div>,
		},
		{
			accessorKey: "document",
			header: ({ column }) => (
				<div className="flex">
					<FilterInput column={column} placeholder="CPF/CNPJ" />
					<Button
						variant="ghost"
						onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
					>
						<ArrowUpDown className="h-4 w-4" />
					</Button>
				</div>
			),
			cell: ({ row }) => <div>{row.getValue("document") || "---"}</div>,
		},
		{
			accessorKey: "createdAt",
			header: ({ column }) => (
				<div className="flex">
					<FilterInput column={column} placeholder="Data" />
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
				return (
					<div>{date ? new Date(date).toLocaleDateString("pt-BR") : "---"}</div>
				);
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
					<div className="text-right" onClick={(e) => e.stopPropagation()}>
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<Button variant="ghost" className="h-8 w-8 p-0">
									<span className="sr-only">Abrir menu</span>
									<MoreHorizontal className="h-4 w-4" />
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent align="end">
								<DropdownMenuLabel>Ações</DropdownMenuLabel>
								<DropdownMenuItem onClick={() => handleOpenDetails(customer)}>
									Ver detalhes
								</DropdownMenuItem>
								<DropdownMenuSeparator />
								<DropdownMenuItem
									onClick={() => navigator.clipboard.writeText(customer.id)}
								>
									Copiar ID
								</DropdownMenuItem>
							</DropdownMenuContent>
						</DropdownMenu>
					</div>
				);
			},
		},
	];

	const table = useReactTable({
		data: customers || [],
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

	if (loading) {
		return <div className="p-4">Carregando...</div>;
	}

	if (error) {
		return (
			<div className="p-4 text-red-500">Erro ao carregar clientes: {error}</div>
		);
	}

	return (
		<div className="flex-1 bg-white p-6">
			<div className="max-w-[1200px] mx-auto">
				<div className="flex items-center justify-between mb-8">
					<div className="flex items-center gap-2">
						<h1 className="text-2xl font-semibold">Meus Clientes</h1>
						<span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full">
							Beta
						</span>
					</div>
					<div className="flex items-center gap-2">
						<Button
							onClick={() => setIsNewOpen(true)}
							className="bg-[--n-active] hover:bg-[--n-active]/90 text-white"
						>
							<Plus className="h-4 w-4 mr-2" />
							Adicionar cliente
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
										onClick={() => handleOpenDetails(row.original)}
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
										Nenhum cliente encontrado.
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

			{/* Modal de Detalhes do Cliente */}
			<Sheet open={isDetailOpen} onOpenChange={setIsDetailOpen}>
				<SheetContent
					side="right"
					className="sm:max-w-xl overflow-y-auto border-l p-6 shadow-lg animate-slideIn"
				>
					<SheetHeader>
						<SheetTitle>
							{isEditing ? "Editar Cliente" : "Detalhes do Cliente"}
						</SheetTitle>
					</SheetHeader>

					{customerLoading ? (
						<div className="py-10 text-center">Carregando informações...</div>
					) : selectedCustomer ? (
						<>
							{!isEditing ? (
								<>
									<div className="flex items-center justify-between mt-6 mb-4">
										<div>
											<h2 className="text-xl font-bold">
												{selectedCustomer.name}
											</h2>
											<p className="text-sm text-muted-foreground">
												{selectedCustomer.email} · Criado em{" "}
												{new Date(
													selectedCustomer.createdAt
												).toLocaleDateString("pt-BR")}
											</p>
										</div>
										<div className="flex gap-2">
											<Button
												variant="outline"
												size="sm"
												onClick={handleEditCustomer}
											>
												<Edit className="h-3.5 w-3.5 mr-1" />
												Editar
											</Button>
											<Button
												variant="destructive"
												size="sm"
												onClick={handleDeleteCustomer}
											>
												<Trash className="h-3.5 w-3.5 mr-1" />
												Excluir
											</Button>
										</div>
									</div>

									<Tabs value={activeTab} onValueChange={setActiveTab}>
										<TabsList className="grid w-full grid-cols-4">
											<TabsTrigger value="details">Dados</TabsTrigger>
											<TabsTrigger value="products">Produtos</TabsTrigger>
											<TabsTrigger value="subscriptions">
												Assinaturas
											</TabsTrigger>
											<TabsTrigger value="invoices">Faturas</TabsTrigger>
										</TabsList>

										<TabsContent value="details" className="mt-4">
											<Card>
												<CardContent className="pt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
													<div>
														<h3 className="text-sm font-medium text-muted-foreground">
															Nome
														</h3>
														<p className="text-base">{selectedCustomer.name}</p>
													</div>
													<div>
														<h3 className="text-sm font-medium text-muted-foreground">
															Email
														</h3>
														<p className="text-base">
															{selectedCustomer.email}
														</p>
													</div>
													<div>
														<h3 className="text-sm font-medium text-muted-foreground">
															Telefone
														</h3>
														<p className="text-base">
															{selectedCustomer.phone || "---"}
														</p>
													</div>
													<div>
														<h3 className="text-sm font-medium text-muted-foreground">
															Documento
														</h3>
														<p className="text-base">
															{selectedCustomer.document || "---"}
														</p>
													</div>
													<div>
														<h3 className="text-sm font-medium text-muted-foreground">
															Tipo de Documento
														</h3>
														<p className="text-base">
															{selectedCustomer.docType || "---"}
														</p>
													</div>
													<div>
														<h3 className="text-sm font-medium text-muted-foreground">
															País
														</h3>
														<p className="text-base">
															{selectedCustomer.country || "---"}
														</p>
													</div>
													<div>
														<h3 className="text-sm font-medium text-muted-foreground">
															ID
														</h3>
														<p className="text-sm font-mono">
															{selectedCustomer.id}
														</p>
													</div>
													<div>
														<h3 className="text-sm font-medium text-muted-foreground">
															Data de Criação
														</h3>
														<p className="text-base">
															{new Date(
																selectedCustomer.createdAt
															).toLocaleDateString("pt-BR")}
														</p>
													</div>
												</CardContent>
											</Card>
										</TabsContent>

										<TabsContent value="products" className="mt-4">
											<Card>
												<CardContent className="pt-6">
													<p className="text-muted-foreground">
														Nenhum produto relacionado a este cliente.
													</p>
												</CardContent>
											</Card>
										</TabsContent>

										<TabsContent value="subscriptions" className="mt-4">
											<Card>
												<CardContent className="pt-6">
													<p className="text-muted-foreground">
														Nenhuma assinatura ativa para este cliente.
													</p>
												</CardContent>
											</Card>
										</TabsContent>

										<TabsContent value="invoices" className="mt-4">
											<Card>
												<CardContent className="pt-6">
													<p className="text-muted-foreground">
														Nenhuma fatura gerada para este cliente.
													</p>
												</CardContent>
											</Card>
										</TabsContent>
									</Tabs>
								</>
							) : (
								<div className="mt-6">
									<Form {...form}>
										<form
											onSubmit={form.handleSubmit(handleUpdateCustomer)}
											className="space-y-6"
										>
											<div className="grid grid-cols-1 gap-6 md:grid-cols-2">
												<FormField
													control={form.control}
													name="name"
													render={({ field }) => (
														<FormItem>
															<FormLabel>Nome</FormLabel>
															<FormControl>
																<Input placeholder="Nome completo" {...field} />
															</FormControl>
															<FormMessage />
														</FormItem>
													)}
												/>

												<FormField
													control={form.control}
													name="email"
													render={({ field }) => (
														<FormItem>
															<FormLabel>Email</FormLabel>
															<FormControl>
																<Input
																	placeholder="email@exemplo.com"
																	{...field}
																/>
															</FormControl>
															<FormMessage />
														</FormItem>
													)}
												/>

												<FormField
													control={form.control}
													name="phone"
													render={({ field }) => (
														<FormItem>
															<FormLabel>Telefone</FormLabel>
															<FormControl>
																<Input
																	placeholder="(00) 00000-0000"
																	{...field}
																/>
															</FormControl>
															<FormMessage />
														</FormItem>
													)}
												/>

												<FormField
													control={form.control}
													name="document"
													render={({ field }) => (
														<FormItem>
															<FormLabel>Documento (CPF/CNPJ)</FormLabel>
															<FormControl>
																<Input
																	placeholder="000.000.000-00"
																	{...field}
																/>
															</FormControl>
															<FormMessage />
														</FormItem>
													)}
												/>

												<FormField
													control={form.control}
													name="docType"
													render={({ field }) => (
														<FormItem>
															<FormLabel>Tipo de Documento</FormLabel>
															<FormControl>
																<Input placeholder="CPF/CNPJ" {...field} />
															</FormControl>
															<FormMessage />
														</FormItem>
													)}
												/>

												<FormField
													control={form.control}
													name="country"
													render={({ field }) => (
														<FormItem>
															<FormLabel>País</FormLabel>
															<FormControl>
																<Input placeholder="País" {...field} />
															</FormControl>
															<FormMessage />
														</FormItem>
													)}
												/>
											</div>

											<SheetFooter>
												<Button
													type="button"
													variant="outline"
													onClick={() => setIsEditing(false)}
												>
													Cancelar
												</Button>
												<Button type="submit">Salvar Alterações</Button>
											</SheetFooter>
										</form>
									</Form>
								</div>
							)}
						</>
					) : null}
				</SheetContent>
			</Sheet>

			{/* Modal de Novo Cliente */}
			<Sheet open={isNewOpen} onOpenChange={setIsNewOpen}>
				<SheetContent
					side="right"
					className="sm:max-w-xl overflow-y-auto border-l p-6 shadow-lg transition-transform duration-500 ease-in-out data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right"
				>
					<SheetHeader>
						<SheetTitle>Novo Cliente</SheetTitle>
					</SheetHeader>

					<div className="mt-6">
						<Form {...form}>
							<form
								onSubmit={form.handleSubmit(handleCreateCustomer)}
								className="space-y-6"
							>
								<div className="grid grid-cols-1 gap-6 md:grid-cols-2">
									<FormField
										control={form.control}
										name="name"
										render={({ field }) => (
											<FormItem>
												<FormLabel>Nome</FormLabel>
												<FormControl>
													<Input placeholder="Nome completo" {...field} />
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>

									<FormField
										control={form.control}
										name="email"
										render={({ field }) => (
											<FormItem>
												<FormLabel>Email</FormLabel>
												<FormControl>
													<Input placeholder="email@exemplo.com" {...field} />
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>

									<FormField
										control={form.control}
										name="phone"
										render={({ field }) => (
											<FormItem>
												<FormLabel>Telefone</FormLabel>
												<FormControl>
													<Input placeholder="(00) 00000-0000" {...field} />
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>

									<FormField
										control={form.control}
										name="document"
										render={({ field }) => (
											<FormItem>
												<FormLabel>Documento (CPF/CNPJ)</FormLabel>
												<FormControl>
													<Input placeholder="000.000.000-00" {...field} />
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>

									<FormField
										control={form.control}
										name="docType"
										render={({ field }) => (
											<FormItem>
												<FormLabel>Tipo de Documento</FormLabel>
												<FormControl>
													<Input placeholder="CPF/CNPJ" {...field} />
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>

									<FormField
										control={form.control}
										name="country"
										render={({ field }) => (
											<FormItem>
												<FormLabel>País</FormLabel>
												<FormControl>
													<Input placeholder="País" {...field} />
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>
								</div>

								<SheetFooter>
									<SheetClose asChild>
										<Button type="button" variant="outline">
											Cancelar
										</Button>
									</SheetClose>
									<Button type="submit">
										<Save className="h-4 w-4 mr-2" />
										Salvar Cliente
									</Button>
								</SheetFooter>
							</form>
						</Form>
					</div>
				</SheetContent>
			</Sheet>
		</div>
	);
}

export default CustomersPage;
