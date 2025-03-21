import React, { useState } from "react";
import { Link } from "react-router-dom";
import useAuth from "../hooks/useAuth";

export function ForgotPasswordPage() {
	const [email, setEmail] = useState("");
	const [step, setStep] = useState<"form" | "sent">("form");
	const [error, setError] = useState<string | null>(null);
	const { forgotPassword, loading } = useAuth();

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setError(null);

		try {
			await forgotPassword(email);
			setStep("sent");
		} catch (error: unknown) {
			console.error("Erro ao solicitar recuperação de senha:", error);
			setError(
				(error as Error)?.message ||
					"Não foi possível enviar o email de recuperação. Tente novamente mais tarde."
			);
		}
	};

	return (
		<div className="flex items-center justify-center min-h-screen bg-gray-100">
			<div className="flex flex-col gap-6 w-full max-w-md">
				<div className="bg-white shadow-md rounded-lg overflow-hidden">
					<div className="text-center px-6 py-4 border-b">
						<h1 className="text-xl font-bold">Recuperar Senha</h1>
						<p className="text-sm text-gray-500 mt-1">
							{step === "form"
								? "Informe seu email para receber as instruções"
								: "Confira seu email para continuar"}
						</p>
					</div>
					<div className="p-6">
						{error && (
							<div className="mb-4 p-3 bg-red-50 text-red-700 border border-red-200 rounded text-sm">
								{error}
							</div>
						)}

						{step === "form" ? (
							<form onSubmit={handleSubmit}>
								<div className="grid gap-6">
									<div className="grid gap-2">
										<label
											htmlFor="email"
											className="block font-medium text-sm"
										>
											Email
										</label>
										<input
											id="email"
											type="email"
											value={email}
											onChange={(e) => setEmail(e.target.value)}
											className="w-full p-2 border rounded"
											placeholder="m@exemplo.com"
											required
										/>
									</div>

									<button
										type="submit"
										className="w-full p-2 bg-blue-600 text-white rounded font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
										disabled={loading}
									>
										{loading ? "Enviando..." : "Enviar instruções"}
									</button>
								</div>
							</form>
						) : (
							<div className="text-center">
								<div className="mb-6 p-4 bg-green-50 text-green-700 rounded">
									<p className="font-medium">Email enviado com sucesso!</p>
									<p className="mt-2">
										Enviamos as instruções para recuperação de senha para:
										<span className="block font-bold mt-1">{email}</span>
									</p>
								</div>

								<p className="text-gray-600 mb-4 text-sm">
									Verifique sua caixa de entrada e siga as instruções recebidas.
								</p>

								<div className="flex justify-center gap-4">
									<button
										onClick={() => setStep("form")}
										className="text-blue-600 text-sm hover:underline focus:outline-none"
									>
										Tentar com outro email
									</button>
								</div>
							</div>
						)}

						<div className="mt-6 text-center text-sm">
							<Link to="/login" className="text-blue-600 hover:underline">
								Voltar para o login
							</Link>
						</div>
					</div>
				</div>
				<div className="text-center text-xs text-gray-500">
					Ao clicar em continuar, você concorda com nossos{" "}
					<a href="#" className="underline hover:text-blue-600">
						Termos de Serviço
					</a>{" "}
					e{" "}
					<a href="#" className="underline hover:text-blue-600">
						Política de Privacidade
					</a>
					.
				</div>
			</div>
		</div>
	);
}

export default ForgotPasswordPage;
