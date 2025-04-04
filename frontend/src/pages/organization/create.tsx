import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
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
} from "@/components/ui/form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import api from "@/services/api";
import useAuth from "@/hooks/useAuth";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { CheckCircle, XCircle } from "lucide-react";

// Schema de validação
const organizationSchema = z.object({
	name: z.string().min(3, "Nome deve ter pelo menos 3 caracteres"),
	email: z.string().email("Email inválido"),
	country: z.string().min(2, "Selecione um país"),
	phone: z.string().optional().or(z.string()), // Garante que aceitamos string vazia
	taxIdType: z.string().min(1, "Tipo de identificação fiscal obrigatório"),
	taxId: z.string().min(1, "Número de identificação fiscal obrigatório"),
	status: z.string().optional(),
});

type OrganizationFormValues = z.infer<typeof organizationSchema>;

export function OrganizationCreatePage() {
	const navigate = useNavigate();
	const [selectedCountry, setSelectedCountry] = useState("BR");
	const { checkOrgAccess } = useAuth();
	const queryClient = useQueryClient();

	// Estados para controlar os AlertDialogs
	const [showSuccessDialog, setShowSuccessDialog] = useState(false);
	const [showErrorDialog, setShowErrorDialog] = useState(false);
	const [errorMessage, setErrorMessage] = useState("");

	const form = useForm<OrganizationFormValues>({
		resolver: zodResolver(organizationSchema),
		defaultValues: {
			name: "",
			email: "",
			country: "BR",
			phone: "",
			taxIdType: "cnpj",
			taxId: "",
			status: "active",
		},
	});

	// Usando TanStack Query para a mutação
	const createOrganizationMutation = useMutation({
		mutationFn: async (data: OrganizationFormValues) => {
			// Usando o caminho correto para o endpoint da API
			console.log("Enviando dados para criar organização:", data);
			const response = await api.post("/organizations", data);
			return response.data;
		},
		onSuccess: async (data) => {
			console.log("Organização criada com sucesso:", data);

			// Se a resposta incluir um token de acesso atualizado
			if (data?.accessToken) {
				// Atualiza o token no localStorage
				localStorage.setItem("token", data.accessToken);
			}

			// Invalidar todas as queries que dependem de organização
			queryClient.invalidateQueries({ queryKey: ["organizations"] });
			queryClient.invalidateQueries({ queryKey: ["users"] });

			// Verifica se agora temos acesso a uma organização
			await checkOrgAccess(false);

			// Mostra o diálogo de sucesso em vez do alert
			setShowSuccessDialog(true);
		},
		onError: (error: AxiosError) => {
			console.error("Erro ao criar organização:", error);

			// Extrair a mensagem de erro de forma segura
			const responseData = error.response?.data as
				| { message?: string }
				| undefined;
			setErrorMessage(
				responseData?.message || "Verifique os dados e tente novamente."
			);
			setShowErrorDialog(true);
		},
	});

	const onSubmit = (data: OrganizationFormValues) => {
		createOrganizationMutation.mutate(data);
	};

	// Função para redirecionar após confirmação de sucesso
	const handleSuccessConfirm = () => {
		setShowSuccessDialog(false);
		navigate("/customers");
	};

	// Atualiza o tipo de identificação fiscal com base no país selecionado
	const handleCountryChange = (value: string) => {
		setSelectedCountry(value);

		let taxIdType = "";
		switch (value) {
			case "BR":
				taxIdType = "cnpj";
				break;
			case "US":
				taxIdType = "ein";
				break;
			default:
				taxIdType = "vat";
		}

		form.setValue("country", value);
		form.setValue("taxIdType", taxIdType);
	};

	// Label para o tipo de identificação fiscal baseado no país
	const getTaxIdLabel = () => {
		switch (selectedCountry) {
			case "BR":
				return "CNPJ";
			case "US":
				return "EIN";
			default:
				return "VAT/Tax ID";
		}
	};

	return (
		<>
			<div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10">
				<div className="w-full max-w-lg">
					<Card>
						<CardHeader>
							<CardTitle className="text-2xl">
								Alterar os dados da organização
							</CardTitle>
						</CardHeader>
						<Form {...form}>
							<form onSubmit={form.handleSubmit(onSubmit)}>
								<CardContent className="space-y-4">
									<FormField
										control={form.control}
										name="name"
										render={({ field }) => (
											<FormItem>
												<FormLabel>Nome fantasia</FormLabel>
												<FormControl>
													<Input placeholder="Nome da sua empresa" {...field} />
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
														type="email"
														placeholder="contato@empresa.com"
														{...field}
													/>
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
												<Select
													onValueChange={handleCountryChange}
													defaultValue={field.value}
												>
													<FormControl>
														<SelectTrigger>
															<SelectValue placeholder="Selecione um país" />
														</SelectTrigger>
													</FormControl>
													<SelectContent>
														<SelectItem value="BR">
															<div className="flex items-center gap-2">
																<span className="fi fi-br"></span>
																Brasil
															</div>
														</SelectItem>
														<SelectItem value="US">
															<div className="flex items-center gap-2">
																<span className="fi fi-us"></span>
																Estados Unidos
															</div>
														</SelectItem>
														<SelectItem value="PT">
															<div className="flex items-center gap-2">
																<span className="fi fi-pt"></span>
																Portugal
															</div>
														</SelectItem>
													</SelectContent>
												</Select>
												<FormMessage />
											</FormItem>
										)}
									/>

									<FormField
										control={form.control}
										name="taxId"
										render={({ field }) => (
											<FormItem>
												<FormLabel>{getTaxIdLabel()}</FormLabel>
												<FormControl>
													<Input placeholder={getTaxIdLabel()} {...field} />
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
												<FormLabel>Telefone (opcional)</FormLabel>
												<FormControl>
													<Input placeholder="+55 11 99999-9999" {...field} />
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>
								</CardContent>

								<CardFooter className="flex justify-between">
									<Button
										variant="outline"
										type="button"
										onClick={() => navigate("/organization/choose")}
										disabled={createOrganizationMutation.isPending}
									>
										Cancelar
									</Button>
									<Button
										type="submit"
										disabled={createOrganizationMutation.isPending}
									>
										{createOrganizationMutation.isPending
											? "Salvando..."
											: "Salvar"}
									</Button>
								</CardFooter>
							</form>
						</Form>
					</Card>
				</div>
			</div>

			{/* AlertDialog para Sucesso */}
			<AlertDialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle className="flex items-center gap-2 text-green-600">
							<CheckCircle className="h-6 w-6" />
							Organização criada com sucesso!
						</AlertDialogTitle>
						<AlertDialogDescription>
							Sua organização foi criada com sucesso. Você será redirecionado
							para a página inicial.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogAction onClick={handleSuccessConfirm}>
							Continuar
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>

			{/* AlertDialog para Erro */}
			<AlertDialog open={showErrorDialog} onOpenChange={setShowErrorDialog}>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle className="flex items-center gap-2 text-red-600">
							<XCircle className="h-6 w-6" />
							Erro ao criar organização
						</AlertDialogTitle>
						<AlertDialogDescription>{errorMessage}</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogAction onClick={() => setShowErrorDialog(false)}>
							Tentar novamente
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</>
	);
}

export default OrganizationCreatePage;
