import React, { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import authService from "@/services/authService";
import { Loader2, CheckCircle2, XCircle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function EmailVerificationPage() {
	const [searchParams] = useSearchParams();
	const [status, setStatus] = useState<"loading" | "success" | "error">(
		"loading"
	);
	const [message, setMessage] = useState("Verificando seu email...");

	useEffect(() => {
		const email = searchParams.get("email");
		const token = searchParams.get("token");

		if (!email || !token) {
			setStatus("error");
			setMessage(
				"Link de verificação inválido. Verifique se o link foi aberto corretamente."
			);
			return;
		}

		const verifyEmail = async () => {
			try {
				const response = await authService.validateEmail(email, token);
				setStatus("success");
				setMessage(
					response.message ||
						"Email verificado com sucesso! Agora você pode fazer login."
				);
			} catch (error: unknown) {
				console.error("Erro na verificação de email:", error);
				const errorMessage =
					(
						error as {
							response?: { data?: { message?: string } };
							message?: string;
						}
					).response?.data?.message ||
					(error as Error).message ||
					"Não foi possível verificar seu email. O link pode ter expirado.";

				if (errorMessage === "User already verified") {
					setStatus("success");
					setMessage("Seu email já foi verificado! Você pode fazer login.");
				} else {
					setStatus("error");
					setMessage(errorMessage);
				}
			}
		};

		verifyEmail();
	}, [searchParams]);

	return (
		<div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10">
			<div className="w-full max-w-md">
				<div className="bg-card flex flex-col gap-6 p-6 rounded-lg shadow-sm">
					<div className="flex flex-col items-center gap-4">
						<Link to="/" className="mb-2">
							<img
								src="/logo-payflow.svg"
								alt="PayFlow Logo"
								className="h-12"
							/>
						</Link>
						<h1 className="text-2xl font-semibold text-center">
							Verificação de Email
						</h1>
					</div>

					<div className="flex flex-col items-center gap-6 py-8">
						{status === "loading" && (
							<>
								<div className="relative">
									<div className="absolute inset-0 flex items-center justify-center">
										<div className="h-32 w-32 rounded-full border-4 border-muted"></div>
									</div>
									<Loader2 className="h-32 w-32 animate-spin text-primary" />
								</div>
								<p className="text-muted-foreground text-center">{message}</p>
							</>
						)}

						{status === "success" && (
							<>
								<div className="relative">
									<div className="absolute inset-0 flex items-center justify-center">
										<div className="h-32 w-32 rounded-full border-4 border-emerald-100"></div>
									</div>
									<CheckCircle2 className="h-32 w-32 text-emerald-500" />
								</div>
								<Alert className="bg-emerald-50 text-emerald-700 border-emerald-200">
									<CheckCircle2 className="h-4 w-4" />
									<AlertTitle>Sucesso!</AlertTitle>
									<AlertDescription>{message}</AlertDescription>
								</Alert>
								<Button
									asChild
									className="w-full bg-primary hover:bg-primary/90"
								>
									<Link to="/login">Ir para o Login</Link>
								</Button>
							</>
						)}

						{status === "error" && (
							<>
								<div className="relative">
									<div className="absolute inset-0 flex items-center justify-center">
										<div className="h-32 w-32 rounded-full border-4 border-destructive/20"></div>
									</div>
									<XCircle className="h-32 w-32 text-destructive" />
								</div>
								<Alert variant="destructive">
									<XCircle className="h-4 w-4" />
									<AlertTitle>Erro na verificação</AlertTitle>
									<AlertDescription>{message}</AlertDescription>
								</Alert>
								<div className="flex flex-col gap-3 w-full">
									<Button asChild variant="outline">
										<Link to="/login" className="w-full">
											<ArrowLeft className="mr-2 h-4 w-4" />
											Voltar para o Login
										</Link>
									</Button>
									<Button
										onClick={() => window.location.reload()}
										variant="default"
									>
										Tentar Novamente
									</Button>
								</div>
							</>
						)}
					</div>
				</div>
			</div>
		</div>
	);
}

export default EmailVerificationPage;
