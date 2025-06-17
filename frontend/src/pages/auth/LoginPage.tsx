import React, { useState, useEffect } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import useAuth from "@/hooks/useAuth";
import { AxiosError } from "axios";
import authService from "@/services/authService";
import { toast } from "sonner";

export function LoginPage() {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [isUnverified, setIsUnverified] = useState(false);
	const [resendingEmail, setResendingEmail] = useState(false);
	const [loginSuccess, setLoginSuccess] = useState(false);
	const [success, setSuccess] = useState<string | null>(null);
	const {
		login,
		loading,
		user,
		isAuthenticated,
		debugAuthState,
		loginWithGoogle,
		loginWithApple,
	} = useAuth();
	const navigate = useNavigate();
	const location = useLocation();

	// Efeito para verificar se há mensagem na navegação
	useEffect(() => {
		if (location.state?.success) {
			toast.success(location.state.success);
			// Limpa o state após usar
			navigate(location.pathname, { replace: true, state: {} });
		}
		if (location.state?.error) {
			toast.error(location.state.error);
			// Limpa o state após usar
			navigate(location.pathname, { replace: true, state: {} });
		}
	}, [location, navigate]);

	// Efeito para verificar se há erro de OAuth na URL
	useEffect(() => {
		const urlParams = new URLSearchParams(location.search);
		const oauthError = urlParams.get("error");

		if (oauthError === "oauth_error") {
			toast.error("Erro na autenticação OAuth. Tente novamente.");
			// Remove o parâmetro de erro da URL
			navigate(location.pathname, { replace: true });
		}
	}, [location.search, location.pathname, navigate]);

	// Efeito para monitorar mudanças no estado de autenticação
	useEffect(() => {
		// Só executa se tiver acabado de fazer login com sucesso
		if (loginSuccess && isAuthenticated && user) {
			console.log(
				"[LoginPage] Login detectado como bem-sucedido, redirecionando"
			);
			console.log("[LoginPage] Estado de autenticação atual:", {
				isAuthenticated,
				user,
			});
			debugAuthState();

			// Adiciona um pequeno atraso para garantir que tudo seja atualizado
			setTimeout(() => {
				navigate("/customers", { replace: true });
			}, 500);
		}
	}, [loginSuccess, isAuthenticated, user, navigate, debugAuthState]);

	const handleLogin = async (e: React.FormEvent) => {
		e.preventDefault();
		setError(null);
		setIsUnverified(false);
		setLoginSuccess(false);
		console.log("[LoginPage] Iniciando processo de login");

		try {
			console.log("[LoginPage] Chamando função login do AuthContext");
			const response = await login({ email, password });
			console.log("[LoginPage] Login bem-sucedido:", response);
			console.log(
				"[LoginPage] Estado após login - isAuthenticated:",
				isAuthenticated
			);
			console.log("[LoginPage] Estado após login - user:", user);

			// Verificar token novamente
			const token = authService.getToken();
			console.log(
				"[LoginPage] Token após login:",
				token ? "Presente" : "Ausente"
			);

			// Verificar se pode ser decodificado
			if (token) {
				try {
					const decoded = authService.decodeToken();
					console.log("[LoginPage] Token decodificado:", decoded);
				} catch (decodeError) {
					console.error("[LoginPage] Erro ao decodificar token:", decodeError);
				}
			}

			// Marca o login como bem-sucedido para o useEffect redirecionar
			setLoginSuccess(true);

			// O redirecionamento será feito pelo useEffect
			console.log(
				"[LoginPage] Login marcado como bem-sucedido, aguardando redirecionamento"
			);
		} catch (error: unknown) {
			console.error("[LoginPage] Erro de login:", error);

			// Verificar se é um erro com estrutura de resposta da API
			const apiError = error as AxiosError<{ message: string }>;
			console.log("[LoginPage] Status do erro:", apiError.response?.status);
			console.log("[LoginPage] Dados do erro:", apiError.response?.data);

			// Obter mensagem de erro
			const errorMessage =
				apiError.response?.data?.message ||
				apiError.message ||
				"Erro ao fazer login. Verifique suas credenciais.";

			// Limpar flags
			setIsUnverified(false);

			// Termos específicos que indicam email não verificado
			const unverifiedTerms = [
				"não verificada",
				"not verified",
				"verificação de email",
				"email verification",
				"confirm your email",
				"confirme seu email",
				"not confirmed",
			];

			// Verificar se é um erro de conta não verificada
			const isEmailNotVerified = unverifiedTerms.some((term) =>
				errorMessage.toLowerCase().includes(term.toLowerCase())
			);

			if (isEmailNotVerified) {
				setIsUnverified(true);
				setError(
					"Conta não verificada. Por favor, verifique seu email e ative sua conta antes de fazer login."
				);
				return;
			}

			// Verificar tipo de erro por status HTTP
			if (apiError.response?.status === 401) {
				// Erro de autenticação (credenciais inválidas)
				setError(
					"Email ou senha incorretos. Verifique suas credenciais e tente novamente."
				);
				return;
			}

			if (apiError.response?.status === 404) {
				// Usuário não encontrado
				setError(
					"Usuário não encontrado. Verifique se o email está correto ou crie uma conta."
				);
				return;
			}

			if (apiError.response?.status === 403) {
				// Acesso proibido - possivelmente email não verificado
				if (errorMessage.toLowerCase().includes("email")) {
					setIsUnverified(true);
					setError(
						"Sua conta precisa ser verificada. Por favor, verifique seu email para ativar sua conta."
					);
				} else {
					setError(
						"Acesso negado. Verifique suas permissões e tente novamente."
					);
				}
				return;
			}

			// Erro de servidor
			if (apiError.response?.status === 500) {
				setError(
					"Ocorreu um erro no servidor. Por favor, tente novamente mais tarde."
				);
				return;
			}

			// Se chegou até aqui, exibe a mensagem original
			setError(errorMessage);
		}
	};

	const handleGoogleLogin = () => {
		console.log("[LoginPage] Iniciando login com Google");
		loginWithGoogle();
	};

	const handleAppleLogin = () => {
		console.log("[LoginPage] Iniciando login com Apple");
		loginWithApple();
	};

	const handleResendVerification = async () => {
		if (!email) return;

		setResendingEmail(true);
		setError(null);
		setSuccess(null);

		try {
			const response = await authService.resendVerificationEmail(email);
			setSuccess(
				response.message ||
					"Email de verificação reenviado com sucesso. Por favor, verifique sua caixa de entrada."
			);
		} catch (error: unknown) {
			console.error("[LoginPage] Erro ao reenviar verificação:", error);
			const apiError = error as AxiosError<{ message: string }>;
			setError(
				apiError.response?.data?.message ||
					"Não foi possível reenviar o email de verificação. Tente novamente mais tarde."
			);
		} finally {
			setResendingEmail(false);
		}
	};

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
						<h1 className="text-xl font-bold">Bem-vindo de volta</h1>
						<p className="text-sm text-gray-500 mt-1">
							Faça login com sua conta Apple ou Google
						</p>
					</div>
					<div className="p-6">
						<form onSubmit={handleLogin}>
							<div className="grid gap-6">
								<div className="flex flex-col gap-4">
									<button
										type="button"
										onClick={handleAppleLogin}
										className="w-full flex items-center justify-center gap-2 py-2 px-4 border border-gray-300 rounded bg-white hover:bg-gray-50"
									>
										<svg
											xmlns="http://www.w3.org/2000/svg"
											viewBox="0 0 24 24"
											className="w-5 h-5"
										>
											<path
												d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"
												fill="currentColor"
											/>
										</svg>
										Login com Apple
									</button>
									<button
										type="button"
										onClick={handleGoogleLogin}
										className="w-full flex items-center justify-center gap-2 py-2 px-4 border border-gray-300 rounded bg-white hover:bg-gray-50"
									>
										<svg
											xmlns="http://www.w3.org/2000/svg"
											viewBox="0 0 24 24"
											className="w-5 h-5"
										>
											<path
												d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"
												fill="currentColor"
											/>
										</svg>
										Login com Google
									</button>
								</div>
								<div className="relative text-center text-sm">
									<div className="absolute inset-0 flex items-center">
										<div className="w-full border-t border-gray-300"></div>
									</div>
									<div className="relative">
										<span className="px-2 bg-white text-gray-500">
											Ou continue com
										</span>
									</div>
								</div>

								{error && (
									<div className="p-3 bg-red-50 text-red-700 border border-red-200 rounded text-sm">
										{error}
										{isUnverified && (
											<div className="mt-2">
												<button
													type="button"
													onClick={handleResendVerification}
													disabled={resendingEmail}
													className="text-blue-600 hover:underline text-sm font-medium"
												>
													{resendingEmail
														? "Reenviando..."
														: "Reenviar email de verificação"}
												</button>
											</div>
										)}
									</div>
								)}

								{success && (
									<div className="p-3 bg-green-50 text-green-700 border border-green-200 rounded text-sm">
										{success}
									</div>
								)}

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
									<div className="grid gap-2">
										<div className="flex items-center">
											<label
												htmlFor="password"
												className="block font-medium text-sm"
											>
												Senha
											</label>
											<Link
												to="/forgot-password"
												className="ml-auto text-sm text-blue-600 hover:underline"
											>
												Esqueceu sua senha?
											</Link>
										</div>
										<input
											id="password"
											type="password"
											value={password}
											onChange={(e) => setPassword(e.target.value)}
											className="w-full p-2 border rounded"
											required
										/>
									</div>
									<button
										type="submit"
										className="w-full p-2 bg-blue-600 text-white rounded font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
										disabled={loading}
									>
										{loading ? "Entrando..." : "Entrar"}
									</button>
								</div>
								<div className="text-center text-sm">
									Não tem uma conta?{" "}
									<Link
										to="/register"
										className="text-blue-600 hover:underline"
									>
										Cadastre-se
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

export default LoginPage;
