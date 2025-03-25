import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useCustomers } from "../../hooks/useCustomers";
import { Customer } from "../../types";
import { Button } from "../../components/ui/button";
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from "../../components/ui/card";
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "../../components/ui/tabs";
import { ArrowLeft, Edit, Trash } from "lucide-react";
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
import { Input } from "../../components/ui/input";

// Esquema de validação do formulário
const formSchema = z.object({
	name: z
		.string()
		.min(2, { message: "O nome deve ter pelo menos 2 caracteres" }),
	email: z.string().email({ message: "Email inválido" }),
	phone: z.string().min(8, { message: "Telefone inválido" }),
	document: z.string().min(1, { message: "Documento é obrigatório" }),
	docType: z.string().min(1, { message: "Tipo de documento é obrigatório" }),
	country: z.string().min(1, { message: "País é obrigatório" }),
});

type FormValues = z.infer<typeof formSchema>;

export function CustomerDetailPage() {
	const { id } = useParams<{ id: string }>();
	const navigate = useNavigate();
	const { getCustomer, updateCustomer, deleteCustomer } = useCustomers();

	const [customer, setCustomer] = useState<Customer | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [isEditing, setIsEditing] = useState(false);
	const [activeTab, setActiveTab] = useState("details");

	const form = useForm<FormValues>({
		resolver: zodResolver(formSchema),
		defaultValues: {
			name: "",
			email: "",
			phone: "",
			document: "",
			docType: "",
			country: "",
		},
	});

	useEffect(() => {
		async function loadCustomer() {
			try {
				if (id) {
					setLoading(true);
					const data = await getCustomer(id);
					setCustomer(data);
					form.reset({
						name: data.name,
						email: data.email,
						phone: data.phone,
						document: data.document || "",
						docType: data.docType || "",
						country: data.country || "",
					});
					setError(null);
				}
			} catch (error) {
				setError("Erro ao carregar dados do cliente");
				console.error(error);
			} finally {
				setLoading(false);
			}
		}

		loadCustomer();
	}, [id, getCustomer, form]);

	const handleEdit = () => {
		setIsEditing(true);
	};

	const handleDelete = async () => {
		try {
			if (
				id &&
				window.confirm("Tem certeza que deseja excluir este cliente?")
			) {
				await deleteCustomer(id);
				navigate("/customers");
			}
		} catch (error) {
			console.error("Erro ao excluir cliente:", error);
		}
	};

	const onSubmit = async (data: FormValues) => {
		try {
			if (id) {
				await updateCustomer(id, data);
				setCustomer({ ...customer, ...data } as Customer);
				setIsEditing(false);
			}
		} catch (error) {
			console.error("Erro ao atualizar cliente:", error);
		}
	};

	const handleCancel = () => {
		setIsEditing(false);
		if (customer) {
			form.reset({
				name: customer.name,
				email: customer.email,
				phone: customer.phone,
				document: customer.document || "",
				docType: customer.docType || "",
				country: customer.country || "",
			});
		}
	};

	if (loading) {
		return <div className="p-8">Carregando...</div>;
	}

	if (error || !customer) {
		return (
			<div className="p-8 text-red-500">
				Erro: {error || "Cliente não encontrado"}
			</div>
		);
	}

	return (
		<div className="flex-1 space-y-4 p-8 pt-6">
			<div className="flex items-center justify-between">
				<div className="space-y-1">
					<div className="flex items-center space-x-2">
						<Button
							variant="outline"
							size="icon"
							onClick={() => navigate("/customers")}
						>
							<ArrowLeft className="h-4 w-4" />
						</Button>
						<h2 className="text-3xl font-bold tracking-tight">
							{isEditing ? "Editar Cliente" : "Detalhes do Cliente"}
						</h2>
					</div>
					<p className="text-muted-foreground">
						{customer.email} · Criado em{" "}
						{new Date(customer.createdAt).toLocaleDateString("pt-BR")}
					</p>
				</div>

				{!isEditing && (
					<div className="flex gap-2">
						<Button variant="outline" onClick={handleEdit}>
							<Edit className="mr-2 h-4 w-4" />
							Editar
						</Button>
						<Button variant="destructive" onClick={handleDelete}>
							<Trash className="mr-2 h-4 w-4" />
							Excluir
						</Button>
					</div>
				)}
			</div>

			{isEditing ? (
				<Card>
					<CardHeader>
						<CardTitle>Editar Informações do Cliente</CardTitle>
					</CardHeader>
					<CardContent>
						<Form {...form}>
							<form
								onSubmit={form.handleSubmit(onSubmit)}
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

								<div className="flex justify-end gap-2">
									<Button
										type="button"
										variant="outline"
										onClick={handleCancel}
									>
										Cancelar
									</Button>
									<Button type="submit">Salvar Alterações</Button>
								</div>
							</form>
						</Form>
					</CardContent>
				</Card>
			) : (
				<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
					<TabsList className="grid w-full grid-cols-4">
						<TabsTrigger value="details">Dados Básicos</TabsTrigger>
						<TabsTrigger value="products">Produtos</TabsTrigger>
						<TabsTrigger value="subscriptions">Assinaturas</TabsTrigger>
						<TabsTrigger value="invoices">Faturas</TabsTrigger>
					</TabsList>

					<TabsContent value="details" className="mt-6">
						<Card>
							<CardHeader>
								<CardTitle>Informações do Cliente</CardTitle>
							</CardHeader>
							<CardContent className="grid grid-cols-1 gap-6 md:grid-cols-2">
								<div>
									<h3 className="text-sm font-medium text-muted-foreground">
										Nome
									</h3>
									<p className="text-base">{customer.name}</p>
								</div>
								<div>
									<h3 className="text-sm font-medium text-muted-foreground">
										Email
									</h3>
									<p className="text-base">{customer.email}</p>
								</div>
								<div>
									<h3 className="text-sm font-medium text-muted-foreground">
										Telefone
									</h3>
									<p className="text-base">{customer.phone}</p>
								</div>
								<div>
									<h3 className="text-sm font-medium text-muted-foreground">
										Documento
									</h3>
									<p className="text-base">
										{customer.document || "Não informado"}
									</p>
								</div>
								<div>
									<h3 className="text-sm font-medium text-muted-foreground">
										Tipo de Documento
									</h3>
									<p className="text-base">
										{customer.docType || "Não informado"}
									</p>
								</div>
								<div>
									<h3 className="text-sm font-medium text-muted-foreground">
										País
									</h3>
									<p className="text-base">
										{customer.country || "Não informado"}
									</p>
								</div>
								<div>
									<h3 className="text-sm font-medium text-muted-foreground">
										ID
									</h3>
									<p className="text-base text-xs font-mono">{customer.id}</p>
								</div>
								<div>
									<h3 className="text-sm font-medium text-muted-foreground">
										Data de Criação
									</h3>
									<p className="text-base">
										{new Date(customer.createdAt).toLocaleDateString("pt-BR")}
									</p>
								</div>
							</CardContent>
						</Card>
					</TabsContent>

					<TabsContent value="products" className="mt-6">
						<Card>
							<CardHeader>
								<CardTitle>Produtos Relacionados</CardTitle>
							</CardHeader>
							<CardContent>
								<p className="text-muted-foreground">
									Nenhum produto relacionado a este cliente.
								</p>
							</CardContent>
						</Card>
					</TabsContent>

					<TabsContent value="subscriptions" className="mt-6">
						<Card>
							<CardHeader>
								<CardTitle>Assinaturas Ativas</CardTitle>
							</CardHeader>
							<CardContent>
								<p className="text-muted-foreground">
									Nenhuma assinatura ativa para este cliente.
								</p>
							</CardContent>
						</Card>
					</TabsContent>

					<TabsContent value="invoices" className="mt-6">
						<Card>
							<CardHeader>
								<CardTitle>Faturas Geradas</CardTitle>
							</CardHeader>
							<CardContent>
								<p className="text-muted-foreground">
									Nenhuma fatura gerada para este cliente.
								</p>
							</CardContent>
						</Card>
					</TabsContent>
				</Tabs>
			)}
		</div>
	);
}

export default CustomerDetailPage;
