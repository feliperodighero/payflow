import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";

export function OAuthCallbackPage() {
	const [status, setStatus] = useState<"processing" | "success" | "error">(
		"processing"
	);
	const [message, setMessage] = useState("Processando autenticação...");
	const { handleOAuthCallback } = useAuth();
	const navigate = useNavigate();

	useEffect(() => {
		const processCallback = async () => {
			try {
				console.log("[OAuthCallback] Processando callback OAuth...");
				const result = await handleOAuthCallback();

				if (result.success) {
					setStatus("success");
					setMessage("Login realizado com sucesso! Redirecionando...");

					// Redireciona após 2 segundos
					setTimeout(() => {
						navigate("/customers", { replace: true });
					}, 2000);
				} else {
					setStatus("error");
					setMessage(result.error || "Erro na autenticação OAuth");

					// Redireciona para login após 3 segundos
					setTimeout(() => {
						navigate("/login", {
							replace: true,
							state: { error: result.error || "Erro na autenticação OAuth" },
						});
					}, 3000);
				}
			} catch (error) {
				console.error("[OAuthCallback] Erro ao processar callback:", error);
				setStatus("error");
				setMessage("Erro inesperado na autenticação");

				// Redireciona para login após 3 segundos
				setTimeout(() => {
					navigate("/login", {
						replace: true,
						state: { error: "Erro inesperado na autenticação" },
					});
				}, 3000);
			}
		};

		processCallback();
	}, [handleOAuthCallback, navigate]);

	return (
		<div className="flex items-center justify-center min-h-screen bg-gray-100">
			<div className="bg-white shadow-md rounded-lg p-8 max-w-md w-full text-center">
				<div className="mb-6">
					{status === "processing" && (
						<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
					)}
					{status === "success" && (
						<div className="text-green-600">
							<svg
								className="w-12 h-12 mx-auto"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M5 13l4 4L19 7"
								/>
							</svg>
						</div>
					)}
					{status === "error" && (
						<div className="text-red-600">
							<svg
								className="w-12 h-12 mx-auto"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M6 18L18 6M6 6l12 12"
								/>
							</svg>
						</div>
					)}
				</div>

				<h2 className="text-xl font-semibold mb-4">
					{status === "processing" && "Processando..."}
					{status === "success" && "Sucesso!"}
					{status === "error" && "Erro"}
				</h2>

				<p className="text-gray-600 mb-4">{message}</p>

				{status === "error" && (
					<button
						onClick={() => navigate("/login")}
						className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
					>
						Voltar ao Login
					</button>
				)}
			</div>
		</div>
	);
}

export default OAuthCallbackPage;
