"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import api from "@/services/api";
import { useNavigate } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AxiosError } from "axios";
import { toast } from "sonner";

const formSchema = z
	.object({
		email: z.string().email("Email inválido").min(1, "Email é obrigatório"),
		first_name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
		last_name: z.string().min(2, "Sobrenome deve ter pelo menos 2 caracteres"),
		password: z
			.string()
			.min(8, "Senha deve ter pelo menos 8 caracteres")
			.regex(/[A-Z]/, "Senha deve conter pelo menos uma letra maiúscula")
			.regex(/[a-z]/, "Senha deve conter pelo menos uma letra minúscula")
			.regex(/[0-9]/, "Senha deve conter pelo menos um número")
			.regex(/[\W_]/, "Senha deve conter pelo menos um caractere especial"),
		confirm_password: z.string(),
	})
	.refine((data) => data.password === data.confirm_password, {
		message: "As senhas não coincidem",
		path: ["confirm_password"],
	});

type FormData = z.infer<typeof formSchema>;

interface AcceptInvitationFormProps {
	email: string;
	token: string;
}

export function AcceptInvitationForm({
	email,
	token,
}: AcceptInvitationFormProps) {
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const navigate = useNavigate();

	const form = useForm<FormData>({
		resolver: zodResolver(formSchema),
		defaultValues: {
			email: email || "",
			first_name: "",
			last_name: "",
			password: "",
			confirm_password: "",
		},
	});

	const handleSubmit = async (data: FormData) => {
		try {
			setIsLoading(true);
			setError(null);

			// Prepara os dados para a API
			const apiData = {
				user: {
					email: data.email,
					first_name: data.first_name,
					last_name: data.last_name,
					password: data.password,
				},
				token: token,
			};

			await api.post("/users/accept-invitation", apiData);

			// Exibe o toast de sucesso
			toast.success("Convite aceito com sucesso! Redirecionando para o login.");

			// Redireciona para o login após o sucesso
			navigate("/login", {
				state: {
					message:
						"Sua conta foi ativada com sucesso! Agora você pode fazer login.",
				},
			});
		} catch (err) {
			console.error("Erro ao aceitar convite:", err);
			const errorMessage =
				err instanceof AxiosError
					? err.response?.data?.message
					: "Erro ao aceitar convite. Verifique as informações e tente novamente.";

			setError(
				errorMessage ||
					"Erro ao conectar com o servidor. Tente novamente mais tarde."
			);
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className="space-y-6">
			<div className="text-center">
				<h1 className="heading-2 mb-2">Complete seu cadastro</h1>
				<p className="normal-text text-muted-foreground">
					Preencha os dados abaixo para aceitar o convite e criar sua conta.
				</p>
			</div>

			{error && (
				<Alert variant="destructive">
					<AlertCircle className="h-4 w-4" />
					<AlertTitle>Erro</AlertTitle>
					<AlertDescription>{error}</AlertDescription>
				</Alert>
			)}

			<Form {...form}>
				<form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
					<FormField
						control={form.control}
						name="email"
						render={({ field }) => (
							<FormItem>
								<FormLabel>Email</FormLabel>
								<FormControl>
									<Input
										placeholder="exemplo@email.com"
										{...field}
										disabled
										className="bg-muted"
										autoComplete="email"
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
						<FormField
							control={form.control}
							name="first_name"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Nome</FormLabel>
									<FormControl>
										<Input
											placeholder="João"
											{...field}
											autoComplete="given-name"
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="last_name"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Sobrenome</FormLabel>
									<FormControl>
										<Input
											placeholder="Silva"
											{...field}
											autoComplete="family-name"
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>

					<FormField
						control={form.control}
						name="password"
						render={({ field }) => (
							<FormItem>
								<FormLabel>Senha</FormLabel>
								<FormControl>
									<Input
										placeholder="********"
										type="password"
										{...field}
										autoComplete="new-password"
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name="confirm_password"
						render={({ field }) => (
							<FormItem>
								<FormLabel>Confirme a senha</FormLabel>
								<FormControl>
									<Input
										placeholder="********"
										type="password"
										{...field}
										autoComplete="new-password"
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<Button type="submit" className="w-full" disabled={isLoading}>
						{isLoading ? "Processando..." : "Ativar minha conta"}
					</Button>
				</form>
			</Form>
		</div>
	);
}
