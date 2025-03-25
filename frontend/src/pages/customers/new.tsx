import React from "react";
import { useNavigate } from "react-router-dom";
import { useCustomerContext } from "../../context/CustomerContext";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "../../components/ui/button";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "../../components/ui/form";
import { Input } from "../../components/ui/input";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "../../components/ui/card";
import { ArrowLeft, Save } from "lucide-react";

// Esquema de validação do formulário
const formSchema = z.object({
	name: z
		.string()
		.min(2, { message: "O nome deve ter pelo menos 2 caracteres" }),
	email: z.string().email({ message: "Email inválido" }),
	phone: z.string().min(8, { message: "Telefone inválido" }),
	document: z.string().min(1, { message: "Documento é obrigatório" }),
	docType: z.string().default("CPF"),
	country: z.string().min(1, { message: "País é obrigatório" }),
});

type FormValues = z.infer<typeof formSchema>;

export function NewCustomerPage() {
	const navigate = useNavigate();
	const { createCustomer } = useCustomerContext();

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

	const onSubmit = async (data: FormValues) => {
		try {
			await createCustomer(data);
			navigate("/customers");
		} catch (error) {
			console.error("Erro ao criar cliente:", error);
		}
	};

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
						<h2 className="text-3xl font-bold tracking-tight">Novo Cliente</h2>
					</div>
					<p className="text-muted-foreground">
						Preencha o formulário abaixo para criar um novo cliente.
					</p>
				</div>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Informações do Cliente</CardTitle>
					<CardDescription>
						Forneça os dados básicos do cliente para registro no sistema.
					</CardDescription>
				</CardHeader>
				<CardContent>
					<Form {...form}>
						<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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

							<CardFooter className="flex justify-end px-0 pb-0">
								<Button
									variant="outline"
									className="mr-2"
									onClick={() => navigate("/customers")}
									type="button"
								>
									Cancelar
								</Button>
								<Button type="submit">
									<Save className="mr-2 h-4 w-4" />
									Salvar Cliente
								</Button>
							</CardFooter>
						</form>
					</Form>
				</CardContent>
			</Card>
		</div>
	);
}

export default NewCustomerPage;
