import React, { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import authService from "../services/authService";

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
				setStatus("error");
				const errorMessage =
					(
						error as {
							response?: { data?: { message?: string } };
							message?: string;
						}
					).response?.data?.message ||
					(error as Error).message ||
					"Não foi possível verificar seu email. O link pode ter expirado.";
				setMessage(errorMessage);
			}
		};

		verifyEmail();
	}, [searchParams]);

	return (
		<div className="flex items-center justify-center min-h-screen bg-gray-100">
			<div className="w-full max-w-md p-6 bg-white rounded-lg shadow-md">
				<div className="text-center">
					<h1 className="text-2xl font-bold mb-4">Verificação de Email</h1>

					{status === "loading" && (
						<div className="py-8">
							<div className="flex justify-center mb-4">
								<div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
							</div>
							<p className="text-gray-600">{message}</p>
						</div>
					)}

					{status === "success" && (
						<div className="py-8">
							<div className="flex justify-center mb-4 text-green-500">
								<svg
									xmlns="http://www.w3.org/2000/svg"
									className="h-16 w-16"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M5 13l4 4L19 7"
									/>
								</svg>
							</div>
							<p className="text-green-600 font-medium mb-6">{message}</p>
							<Link
								to="/login"
								className="inline-block px-6 py-2 bg-blue-600 text-white font-medium rounded hover:bg-blue-700 transition-colors"
							>
								Ir para o Login
							</Link>
						</div>
					)}

					{status === "error" && (
						<div className="py-8">
							<div className="flex justify-center mb-4 text-red-500">
								<svg
									xmlns="http://www.w3.org/2000/svg"
									className="h-16 w-16"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M6 18L18 6M6 6l12 12"
									/>
								</svg>
							</div>
							<p className="text-green-600 font-medium mb-6">{message}</p>
							<div className="flex flex-col gap-4">
								<Link
									to="/login"
									className="inline-block px-6 py-2 bg-blue-600 text-white font-medium rounded hover:bg-blue-700 transition-colors"
								>
									Voltar para o Login
								</Link>
								<button
									onClick={() => window.location.reload()}
									className="inline-block px-6 py-2 border border-gray-300 text-gray-700 font-medium rounded hover:bg-gray-50 transition-colors"
								>
									Tentar Novamente
								</button>
							</div>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}

export default EmailVerificationPage;
