import React, { useState, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import useAuth from "../hooks/useAuth";

export function ResetPasswordPage() {
	const [password, setPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [token, setToken] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [success, setSuccess] = useState(false);

	const { resetPassword, loading } = useAuth();
	const navigate = useNavigate();
	const location = useLocation();

	// Extrair token da URL (query parameter)
	useEffect(() => {
		const query = new URLSearchParams(location.search);
		const tokenFromUrl = query.get("token");

		if (tokenFromUrl) {
			setToken(tokenFromUrl);
		} else {
			setError("Token de redefinição não encontrado na URL.");
		}
	}, [location.search]);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setError(null);

		// Validações básicas
		if (password !== confirmPassword) {
			setError("As senhas não coincidem.");
			return;
		}

		if (password.length < 6) {
			setError("A senha deve ter pelo menos 6 caracteres.");
			return;
		}

		if (!token) {
			setError("Token de redefinição inválido ou ausente.");
			return;
		}

		try {
			await resetPassword(token, password);
			setSuccess(true);

			// Redirecionar para login após alguns segundos
			setTimeout(() => {
				navigate("/login");
			}, 3000);
		} catch (error: unknown) {
			console.error("Erro ao redefinir senha:", error);
			setError(
				(error as Error)?.message ||
					"Não foi possível redefinir sua senha. Tente novamente."
			);
		}
	};

	return (
		<div className="flex items-center justify-center min-h-screen bg-gray-100">
			<div className="flex flex-col gap-6 w-full max-w-md">
				<div className="bg-white shadow-md rounded-lg overflow-hidden">
					<div className="text-center px-6 py-4 border-b">
						<h1 className="text-xl font-bold">Redefinir Senha</h1>
						<p className="text-sm text-gray-500 mt-1">
							{success
								? "Sua senha foi redefinida com sucesso"
								: "Crie uma nova senha para sua conta"}
						</p>
					</div>
					<div className="p-6">
						{error && (
							<div className="mb-4 p-3 bg-red-50 text-red-700 border border-red-200 rounded text-sm">
								{error}
							</div>
						)}

						{success ? (
							<div className="text-center">
								<div className="mb-6 p-4 bg-green-50 text-green-700 rounded">
									<p className="font-medium">Senha redefinida com sucesso!</p>
									<p className="mt-2 text-sm">
										Você será redirecionado para a página de login em instantes.
									</p>
								</div>

								<Link
									to="/login"
									className="px-4 py-2 bg-blue-600 text-white rounded inline-block hover:bg-blue-700"
								>
									Ir para o login agora
								</Link>
							</div>
						) : (
							<form onSubmit={handleSubmit}>
								{!token && (
									<div className="mb-4 p-3 bg-yellow-50 text-yellow-700 border border-yellow-200 rounded text-sm">
										O link de redefinição de senha parece estar incorreto ou
										expirado.
										<div className="mt-2">
											<Link
												to="/forgot-password"
												className="text-blue-600 hover:underline"
											>
												Solicitar um novo link
											</Link>
										</div>
									</div>
								)}

								<div className="grid gap-6">
									<div className="grid gap-2">
										<label
											htmlFor="password"
											className="block font-medium text-sm"
										>
											Nova Senha
										</label>
										<input
											id="password"
											type="password"
											value={password}
											onChange={(e) => setPassword(e.target.value)}
											className="w-full p-2 border rounded"
											placeholder="Digite sua nova senha"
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
											Confirmar Nova Senha
										</label>
										<input
											id="confirmPassword"
											type="password"
											value={confirmPassword}
											onChange={(e) => setConfirmPassword(e.target.value)}
											className="w-full p-2 border rounded"
											placeholder="Confirme sua nova senha"
											required
										/>
									</div>

									<button
										type="submit"
										className="w-full p-2 bg-blue-600 text-white rounded font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
										disabled={loading || !token}
									>
										{loading ? "Redefinindo..." : "Redefinir Senha"}
									</button>

									<div className="text-center text-sm">
										<Link to="/login" className="text-blue-600 hover:underline">
											Voltar para o login
										</Link>
									</div>
								</div>
							</form>
						)}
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

export default ResetPasswordPage;
