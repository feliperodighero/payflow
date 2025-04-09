import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import authService from "../services/authService";
import { AxiosError } from "axios";

export function RegisterPage() {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [firstName, setFirstName] = useState("");
	const [lastName, setLastName] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [successMessage, setSuccessMessage] = useState<string | null>(null);
	const [success, setSuccess] = useState<boolean>(false);
	const [registeredEmail, setRegisteredEmail] = useState<string>("");
	const [resendingEmail, setResendingEmail] = useState<boolean>(false);
	const [initialized, setInitialized] = useState<boolean>(false);

	const { signup, loading } = useAuth();

	useEffect(() => {
		if (!initialized) {
			setInitialized(true);
		}
	}, []);

	const handleRegister = async (e: React.FormEvent) => {
		e.preventDefault();
		setError(null);
		setSuccess(false);

		// Validação básica
		if (password !== confirmPassword) {
			setError("As senhas não coincidem");
			return;
		}

		if (password.length < 6) {
			setError("A senha deve ter pelo menos 6 caracteres");
			return;
		}

		try {
			await signup({
				email,
				password,
				first_name: firstName,
				last_name: lastName,
			});

			setSuccess(true);
			setRegisteredEmail(email);

			// Limpar formulário
			setPassword("");
			setConfirmPassword("");
		} catch (error: unknown) {
			console.error("[RegisterPage] Erro no registro:", error);

			// Tratamento específico para diferentes tipos de erro
			const apiError = error as AxiosError<{ message?: string }>;
			console.log("[RegisterPage] Status do erro:", apiError.response?.status);
			console.log("[RegisterPage] Dados do erro:", apiError.response?.data);

			// Se for erro 500, verificar se a mensagem indica que o email já existe
			if (apiError.response?.status === 500) {
				const errorData = apiError.response?.data;
				const errorMsg =
					typeof errorData === "string" ? errorData : errorData?.message || "";

				// Verificar se o erro 500 contém informações sobre email duplicado
				if (
					errorMsg.toLowerCase().includes("email") &&
					(errorMsg.toLowerCase().includes("already") ||
						errorMsg.toLowerCase().includes("duplicated") ||
						errorMsg.toLowerCase().includes("já existe") ||
						errorMsg.toLowerCase().includes("já cadastrado"))
				) {
					setError(
						"Este email já está sendo usado por outra conta. Tente fazer login ou recuperar sua senha."
					);
					return;
				}

				setError(
					"Ocorreu um erro interno no servidor. Por favor, tente novamente mais tarde."
				);
				return;
			}

			// Verificar status de conflito (comum para recursos duplicados)
			if (apiError.response?.status === 409) {
				setError(
					"Este email já está sendo usado por outra conta. Tente fazer login ou recuperar sua senha."
				);
				return;
			}

			const errorMessage =
				apiError.response?.data?.message ||
				(error as Error)?.message ||
				"Erro ao registrar. Tente novamente.";

			// Categorizar erros comuns
			if (
				errorMessage.includes("already in use") ||
				errorMessage.includes("already exists") ||
				errorMessage.includes("já está em uso") ||
				errorMessage.includes("já existe")
			) {
				setError(
					"Este email já está sendo usado por outra conta. Tente fazer login ou recuperar sua senha."
				);
			} else if (
				errorMessage.includes("invalid email") ||
				errorMessage.includes("email inválido")
			) {
				setError(
					"O formato do email fornecido é inválido. Por favor, verifique e tente novamente."
				);
			} else if (
				errorMessage.includes("weak password") ||
				errorMessage.includes("senha fraca")
			) {
				setError(
					"A senha fornecida é muito fraca. Use uma combinação de letras, números e caracteres especiais."
				);
			} else {
				setError(errorMessage);
			}
		}
	};

	const handleResendVerification = async () => {
		if (!registeredEmail) return;

		setResendingEmail(true);
		setError(null);
		setSuccessMessage(null);

		try {
			const response = await authService.resendVerificationEmail(
				registeredEmail
			);
			// Mostrar mensagem de sucesso
			setSuccessMessage(
				response.message ||
					"Email de verificação reenviado com sucesso. Verifique sua caixa de entrada."
			);
		} catch (error: unknown) {
			console.error("Erro ao reenviar verificação:", error);
			setError(
				(error as Error)?.message ||
					"Não foi possível reenviar o email de verificação. Tente novamente mais tarde."
			);
		} finally {
			setResendingEmail(false);
		}
	};

	// Se o registro foi bem-sucedido, mostrar a mensagem de verificação
	if (success) {
		return (
			<div className="flex items-center justify-center min-h-screen bg-gray-100">
				<div className="flex flex-col gap-6 w-full max-w-md">
					<div className="bg-white shadow-md rounded-lg overflow-hidden">
						<div className="text-center px-6 py-4 border-b">
							<h1 className="text-xl font-bold">Conta Criada com Sucesso!</h1>
							<p className="text-sm text-gray-500 mt-1">
								Verifique seu email para ativar sua conta
							</p>
						</div>
						<div className="p-6">
							{error && (
								<div className="mb-4 p-3 bg-red-50 text-red-700 border border-red-200 rounded text-sm">
									{error}
								</div>
							)}

							{successMessage && (
								<div className="mb-4 p-3 bg-green-50 text-green-700 border border-green-200 rounded text-sm">
									{successMessage}
								</div>
							)}

							<div className="mb-6 p-4 bg-blue-50 text-blue-700 border border-blue-200 rounded">
								<h3 className="font-bold mb-2">
									Verifique sua caixa de entrada
								</h3>
								<p>
									Enviamos um email de confirmação para:
									<span className="block font-bold mt-1">
										{registeredEmail}
									</span>
								</p>
								<p className="mt-2 text-sm">
									Você precisa verificar seu email antes de fazer login.
									Verifique sua caixa de entrada e clique no link para ativar
									sua conta.
								</p>
							</div>

							<div className="grid gap-4">
								<p className="text-center text-sm text-gray-600">
									Não recebeu o email?
								</p>
								<button
									onClick={handleResendVerification}
									disabled={resendingEmail}
									className="w-full p-2 border border-blue-300 text-blue-600 rounded font-medium hover:bg-blue-50 transition-colors"
								>
									{resendingEmail
										? "Reenviando..."
										: "Reenviar email de verificação"}
								</button>

								<Link
									to="/login"
									className="w-full p-2 bg-green-600 text-white rounded font-medium hover:bg-green-700 text-center transition-colors"
								>
									Ir para o Login
								</Link>
							</div>
						</div>
					</div>
				</div>
			</div>
		);
	}

	return (
		<div className="flex items-center justify-center min-h-screen bg-gray-100">
			<div className="flex flex-col gap-6 w-full max-w-md">
				<div className="bg-white shadow-md rounded-lg overflow-hidden">
					<div className="text-center px-6 py-4 border-b">
						<img
							src="/logo-payflow.svg"
							alt="Logo"
							className=" mx-auto mt-2 mb-4"
						/>
						<h1 className="text-xl font-bold">Criar Nova Conta</h1>
						<p className="text-sm text-gray-500 mt-1">
							Preencha o formulário para se registrar
						</p>
					</div>
					<div className="p-6">
						{error && (
							<div className="mb-4 p-3 bg-red-50 text-red-700 border border-red-200 rounded text-sm">
								{error}
							</div>
						)}

						<form onSubmit={handleRegister}>
							<div className="grid gap-6">
								<div className="grid grid-cols-2 gap-4">
									<div className="grid gap-2">
										<label
											htmlFor="firstName"
											className="block font-medium text-sm"
										>
											Nome
										</label>
										<input
											id="firstName"
											type="text"
											value={firstName}
											onChange={(e) => setFirstName(e.target.value)}
											className="w-full p-2 border rounded"
											placeholder="Seu nome"
											required
										/>
									</div>

									<div className="grid gap-2">
										<label
											htmlFor="lastName"
											className="block font-medium text-sm"
										>
											Sobrenome
										</label>
										<input
											id="lastName"
											type="text"
											value={lastName}
											onChange={(e) => setLastName(e.target.value)}
											className="w-full p-2 border rounded"
											placeholder="Seu sobrenome"
											required
										/>
									</div>
								</div>

								<div className="grid gap-2">
									<label htmlFor="email" className="block font-medium text-sm">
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

								<div className="grid gap-2">
									<label
										htmlFor="password"
										className="block font-medium text-sm"
									>
										Senha
									</label>
									<input
										id="password"
										type="password"
										value={password}
										onChange={(e) => setPassword(e.target.value)}
										className="w-full p-2 border rounded"
										placeholder="Sua senha"
										required
									/>
									<p className="text-xs text-gray-500">
										A senha deve ter pelo menos 6 caracteres
									</p>
								</div>

								<div className="grid gap-2">
									<label
										htmlFor="confirmPassword"
										className="block font-medium text-sm"
									>
										Confirmar Senha
									</label>
									<input
										id="confirmPassword"
										type="password"
										value={confirmPassword}
										onChange={(e) => setConfirmPassword(e.target.value)}
										className="w-full p-2 border rounded"
										placeholder="Confirme sua senha"
										required
									/>
								</div>

								<button
									type="submit"
									className="w-full p-2 bg-blue-600 text-white rounded font-medium hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
									disabled={loading || success}
								>
									{loading ? "Criando conta..." : "Criar conta"}
								</button>

								<div className="text-center text-sm">
									Já tem uma conta?{" "}
									<Link to="/login" className="text-blue-600 hover:underline">
										Faça login
									</Link>
								</div>
							</div>
						</form>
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

export default RegisterPage;
