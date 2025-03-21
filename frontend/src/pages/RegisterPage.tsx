import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import useAuth from "../hooks/useAuth";

export function RegisterPage() {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [firstName, setFirstName] = useState("");
	const [lastName, setLastName] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [success, setSuccess] = useState<boolean>(false);

	const { signup, loading } = useAuth();
	const navigate = useNavigate();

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

			// Limpar formulário
			setEmail("");
			setPassword("");
			setConfirmPassword("");
			setFirstName("");
			setLastName("");

			// Redirecionar para login após 2 segundos
			setTimeout(() => {
				navigate("/login");
			}, 2000);
		} catch (error: unknown) {
			console.error("Erro no registro:", error);
			setError(
				(error as Error)?.message || "Erro ao registrar. Tente novamente."
			);
		}
	};

	return (
		<div className="flex items-center justify-center min-h-screen bg-gray-100">
			<div className="flex flex-col gap-6 w-full max-w-md">
				<div className="bg-white shadow-md rounded-lg overflow-hidden">
					<div className="text-center px-6 py-4 border-b">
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

						{success && (
							<div className="mb-4 p-3 bg-green-50 text-green-700 border border-green-200 rounded text-sm">
								Registro realizado com sucesso! Redirecionando para o login...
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
									className="w-full p-2 bg-green-600 text-white rounded font-medium hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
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
