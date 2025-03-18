import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useClients } from "../../hooks/useClients";
import { Client } from "../../types";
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
	country: z.string().min(1, { message: "País é obrigatório" }),
});

type FormValues = z.infer<typeof formSchema>;

export function ClientDetailPage() {
	const { id } = useParams<{ id: string }>();
	const navigate = useNavigate();
	const { getClient, updateClient, deleteClient } = useClients();

	const [client, setClient] = useState<Client | null>(null);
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
			country: "",
		},
	});

	useEffect(() => {
		async function loadClient() {
			try {
				if (id) {
					setLoading(true);
					const data = await getClient(id);
					setClient(data);
					form.reset({
						name: data.name,
						email: data.email,
						phone: data.phone,
						document: data.document || "",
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

		loadClient();
	}, [id, getClient, form]);

	const handleEdit = () => {
		setIsEditing(true);
	};

	const handleDelete = async () => {
		try {
			if (
				id &&
				window.confirm("Tem certeza que deseja excluir este cliente?")
			) {
				await deleteClient(id);
				navigate("/clients");
			}
		} catch (error) {
			console.error("Erro ao excluir cliente:", error);
		}
	};

	const onSubmit = async (data: FormValues) => {
		try {
			if (id) {
				await updateClient(id, data);
				setClient({ ...client, ...data } as Client);
				setIsEditing(false);
			}
		} catch (error) {
			console.error("Erro ao atualizar cliente:", error);
		}
	};

	const handleCancel = () => {
		setIsEditing(false);
		if (client) {
			form.reset({
				name: client.name,
				email: client.email,
				phone: client.phone,
				document: client.document || "",
				country: client.country || "",
			});
		}
	};

	if (loading) {
		return <div className="p-8">Carregando...</div>;
	}

	if (error || !client) {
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
							onClick={() => navigate("/clients")}
						>
							<ArrowLeft className="h-4 w-4" />
						</Button>
						<h2 className="text-3xl font-bold tracking-tight">
							{isEditing ? "Editar Cliente" : "Detalhes do Cliente"}
						</h2>
					</div>
					<p className="text-muted-foreground">
						{client.email} · Criado em{" "}
						{new Date(client.createdAt).toLocaleDateString("pt-BR")}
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
					<TabsList className="grid w-full grid-cols-5">
						<TabsTrigger value="details">Dados Básicos</TabsTrigger>
						<TabsTrigger value="customers">Customers</TabsTrigger>
						<TabsTrigger value="products">Products</TabsTrigger>
						<TabsTrigger value="subscriptions">Subscriptions</TabsTrigger>
						<TabsTrigger value="invoices">Invoices</TabsTrigger>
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
									<p className="text-base">{client.name}</p>
								</div>
								<div>
									<h3 className="text-sm font-medium text-muted-foreground">
										Email
									</h3>
									<p className="text-base">{client.email}</p>
								</div>
								<div>
									<h3 className="text-sm font-medium text-muted-foreground">
										Telefone
									</h3>
									<p className="text-base">{client.phone}</p>
								</div>
								<div>
									<h3 className="text-sm font-medium text-muted-foreground">
										Documento
									</h3>
									<p className="text-base">
										{client.document || "Não informado"}
									</p>
								</div>
								<div>
									<h3 className="text-sm font-medium text-muted-foreground">
										País
									</h3>
									<p className="text-base">
										{client.country || "Não informado"}
									</p>
								</div>
								<div>
									<h3 className="text-sm font-medium text-muted-foreground">
										Status
									</h3>
									<p className="text-base">{client.status || "Ativo"}</p>
								</div>
								<div>
									<h3 className="text-sm font-medium text-muted-foreground">
										ID
									</h3>
									<p className="text-base text-xs font-mono">{client.id}</p>
								</div>
								<div>
									<h3 className="text-sm font-medium text-muted-foreground">
										Data de Criação
									</h3>
									<p className="text-base">
										{new Date(client.createdAt).toLocaleDateString("pt-BR")}
									</p>
								</div>
							</CardContent>
						</Card>
					</TabsContent>

					<TabsContent value="customers" className="mt-6">
						<Card>
							<CardHeader>
								<CardTitle>Customers Vinculados</CardTitle>
							</CardHeader>
							<CardContent>
								<p className="text-muted-foreground">
									Nenhum customer vinculado a este cliente.
								</p>
							</CardContent>
						</Card>
					</TabsContent>

					<TabsContent value="products" className="mt-6">
						<Card>
							<CardHeader>
								<CardTitle>Products Relacionados</CardTitle>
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
								<CardTitle>Subscriptions Ativas</CardTitle>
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
								<CardTitle>Invoices Geradas</CardTitle>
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

export default ClientDetailPage;
