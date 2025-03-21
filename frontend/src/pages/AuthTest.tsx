import React, { useState, useEffect } from "react";
import useAuth from "../hooks/useAuth";
import {
	AuthCredentials,
	SignupData,
	ApiResponse,
	AuthResponse,
} from "../services/authService";
import api from "../services/api";
import { AxiosResponse } from "axios";

export function AuthTestPage() {
	// Estados para formulários
	const [email, setEmail] = useState("teste@exemplo.com");
	const [password, setPassword] = useState("Senha@123");
	const [firstName, setFirstName] = useState("Usuário");
	const [lastName, setLastName] = useState("Teste");
	const [resetToken, setResetToken] = useState("");
	const [newPassword, setNewPassword] = useState("");
	const [apiResponse, setApiResponse] = useState<
		ApiResponse | AuthResponse | Record<string, unknown> | null
	>(null);
	const [testResults, setTestResults] = useState<Record<string, boolean>>({});
	const [error, setError] = useState<string | null>(null);

	// Acesso ao contexto de autenticação
	const {
		user,
		isAuthenticated,
		loading,
		login,
		signup,
		logout,
		forgotPassword,
		resetPassword,
	} = useAuth();

	// Mostra os resultados dos testes no console
	useEffect(() => {
		console.log("Estado atual da autenticação:", {
			user,
			isAuthenticated,
			loading,
		});
	}, [user, isAuthenticated, loading]);

	// Funções de teste
	const testarLogin = async () => {
		try {
			setError(null);
			const credentials: AuthCredentials = { email, password };
			const response = await login(credentials);
			setApiResponse(response);
			setTestResults({ ...testResults, login: true });
			console.log("Login bem-sucedido:", response);
		} catch (error: unknown) {
			console.error("Erro no login:", error);
			setError(
				`Erro no login: ${(error as Error)?.message || JSON.stringify(error)}`
			);
			setTestResults({ ...testResults, login: false });
		}
	};

	const testarCadastro = async () => {
		try {
			setError(null);
			const data: SignupData = {
				email,
				password,
				first_name: firstName,
				last_name: lastName,
			};
			const response = await signup(data);
			setApiResponse(response);
			setTestResults({ ...testResults, signup: true });
			console.log("Cadastro bem-sucedido:", response);
		} catch (error: unknown) {
			console.error("Erro no cadastro:", error);
			setError(
				`Erro no cadastro: ${
					(error as Error)?.message || JSON.stringify(error)
				}`
			);
			setTestResults({ ...testResults, signup: false });
		}
	};

	const testarLogout = async () => {
		try {
			setError(null);
			await logout();
			setApiResponse({ message: "Logout realizado com sucesso" });
			setTestResults({ ...testResults, logout: true });
			console.log("Logout bem-sucedido");
		} catch (error: unknown) {
			console.error("Erro no logout:", error);
			setError(
				`Erro no logout: ${(error as Error)?.message || JSON.stringify(error)}`
			);
			setTestResults({ ...testResults, logout: false });
		}
	};

	const testarEsqueciSenha = async () => {
		try {
			setError(null);
			const response = await forgotPassword(email);
			setApiResponse(response);
			setTestResults({ ...testResults, forgotPassword: true });
			console.log(
				"Solicitação de recuperação de senha bem-sucedida:",
				response
			);
		} catch (error: unknown) {
			console.error("Erro na recuperação de senha:", error);
			setError(
				`Erro na recuperação de senha: ${
					(error as Error)?.message || JSON.stringify(error)
				}`
			);
			setTestResults({ ...testResults, forgotPassword: false });
		}
	};

	const testarResetSenha = async () => {
		try {
			setError(null);
			const response = await resetPassword(resetToken, newPassword);
			setApiResponse(response);
			setTestResults({ ...testResults, resetPassword: true });
			console.log("Redefinição de senha bem-sucedida:", response);
		} catch (error: unknown) {
			console.error("Erro na redefinição de senha:", error);
			setError(
				`Erro na redefinição de senha: ${
					(error as Error)?.message || JSON.stringify(error)
				}`
			);
			setTestResults({ ...testResults, resetPassword: false });
		}
	};

	const testarRequisicaoAutenticada = async () => {
		try {
			setError(null);
			const response: AxiosResponse = await api.get("/auth/me");
			setApiResponse(response.data);
			setTestResults({ ...testResults, authenticatedRequest: true });
			console.log("Requisição autenticada bem-sucedida:", response.data);
		} catch (error: unknown) {
			console.error("Erro na requisição autenticada:", error);
			setError(
				`Erro na requisição autenticada: ${
					(error as Error)?.message || JSON.stringify(error)
				}`
			);
			setTestResults({ ...testResults, authenticatedRequest: false });
		}
	};

	const testarRefreshToken = async () => {
		try {
			setError(null);
			// Forçar uma situação que exige refresh token
			// Modificando o token atual para um inválido temporariamente
			const originalToken = localStorage.getItem("@payflow:token");
			localStorage.setItem("@payflow:token", "invalid_token_to_force_refresh");

			const response: AxiosResponse = await api.get("/auth/me");
			setApiResponse(response.data);
			setTestResults({ ...testResults, refreshToken: true });
			console.log("Refresh token bem-sucedido:", response.data);

			// Restaurar token original se o refresh não funcionou
			if (originalToken) {
				localStorage.setItem("@payflow:token", originalToken);
			}
		} catch (error: unknown) {
			console.error("Erro no refresh token:", error);
			setError(
				`Erro no refresh token: ${
					(error as Error)?.message || JSON.stringify(error)
				}`
			);
			setTestResults({ ...testResults, refreshToken: false });
		}
	};

	return (
		<div className="p-6 max-w-4xl mx-auto">
			<h1 className="text-2xl font-bold mb-6">
				Teste do Sistema de Autenticação
			</h1>

			{/* Status atual */}
			<div className="mb-6 p-4 border rounded bg-gray-50">
				<h2 className="font-bold mb-2">Status atual:</h2>
				<div>Loading: {loading ? "Sim" : "Não"}</div>
				<div>Autenticado: {isAuthenticated ? "Sim" : "Não"}</div>
				<div>Usuário: {user ? JSON.stringify(user) : "Nenhum"}</div>
			</div>

			{/* Mensagem de erro */}
			{error && (
				<div className="mb-6 p-4 border rounded bg-red-50 text-red-700">
					{error}
				</div>
			)}

			{/* Resposta da API */}
			{apiResponse && (
				<div className="mb-6 p-4 border rounded bg-blue-50">
					<h2 className="font-bold mb-2">Última resposta:</h2>
					<pre className="whitespace-pre-wrap">
						{JSON.stringify(apiResponse, null, 2)}
					</pre>
				</div>
			)}

			{/* Resultados dos testes */}
			{Object.keys(testResults).length > 0 && (
				<div className="mb-6 p-4 border rounded bg-gray-50">
					<h2 className="font-bold mb-2">Resultados dos testes:</h2>
					<ul>
						{Object.entries(testResults).map(([test, passed]) => (
							<li
								key={test}
								className={passed ? "text-green-600" : "text-red-600"}
							>
								{test}: {passed ? "Passou" : "Falhou"}
							</li>
						))}
					</ul>
				</div>
			)}

			<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
				{/* Formulário de login */}
				<div className="p-4 border rounded">
					<h2 className="font-bold mb-4">1. Login</h2>
					<div className="mb-3">
						<label className="block mb-1">Email:</label>
						<input
							type="email"
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							className="w-full p-2 border rounded"
						/>
					</div>
					<div className="mb-3">
						<label className="block mb-1">Senha:</label>
						<input
							type="password"
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							className="w-full p-2 border rounded"
						/>
					</div>
					<button
						onClick={testarLogin}
						className="px-4 py-2 bg-blue-600 text-white rounded"
						disabled={loading}
					>
						Testar Login
					</button>
				</div>

				{/* Formulário de cadastro */}
				<div className="p-4 border rounded">
					<h2 className="font-bold mb-4">2. Cadastro</h2>
					<div className="mb-3">
						<label className="block mb-1">Nome:</label>
						<input
							type="text"
							value={firstName}
							onChange={(e) => setFirstName(e.target.value)}
							className="w-full p-2 border rounded"
						/>
					</div>
					<div className="mb-3">
						<label className="block mb-1">Sobrenome:</label>
						<input
							type="text"
							value={lastName}
							onChange={(e) => setLastName(e.target.value)}
							className="w-full p-2 border rounded"
						/>
					</div>
					<div className="mb-3">
						<label className="block mb-1">Email:</label>
						<input
							type="email"
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							className="w-full p-2 border rounded"
						/>
					</div>
					<div className="mb-3">
						<label className="block mb-1">Senha:</label>
						<input
							type="password"
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							className="w-full p-2 border rounded"
						/>
					</div>
					<button
						onClick={testarCadastro}
						className="px-4 py-2 bg-green-600 text-white rounded"
						disabled={loading}
					>
						Testar Cadastro
					</button>
				</div>

				{/* Outras funcionalidades */}
				<div className="p-4 border rounded">
					<h2 className="font-bold mb-4">3. Outras operações</h2>

					<div className="mb-3">
						<button
							onClick={testarLogout}
							className="px-4 py-2 bg-red-600 text-white rounded w-full mb-2"
							disabled={loading || !isAuthenticated}
						>
							Testar Logout
						</button>
					</div>

					<div className="mb-3">
						<button
							onClick={testarRequisicaoAutenticada}
							className="px-4 py-2 bg-purple-600 text-white rounded w-full mb-2"
							disabled={loading || !isAuthenticated}
						>
							Testar Requisição Autenticada
						</button>
					</div>

					<div className="mb-3">
						<button
							onClick={testarRefreshToken}
							className="px-4 py-2 bg-yellow-600 text-white rounded w-full"
							disabled={loading || !isAuthenticated}
						>
							Testar Refresh Token
						</button>
					</div>
				</div>

				{/* Recuperação de senha */}
				<div className="p-4 border rounded">
					<h2 className="font-bold mb-4">4. Recuperação de senha</h2>

					<div className="mb-3">
						<label className="block mb-1">Email:</label>
						<input
							type="email"
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							className="w-full p-2 border rounded"
						/>
						<button
							onClick={testarEsqueciSenha}
							className="px-4 py-2 bg-indigo-600 text-white rounded mt-2 w-full"
							disabled={loading}
						>
							Testar "Esqueci minha senha"
						</button>
					</div>

					<div className="mb-3">
						<label className="block mb-1">Token de reset:</label>
						<input
							type="text"
							value={resetToken}
							onChange={(e) => setResetToken(e.target.value)}
							className="w-full p-2 border rounded"
						/>
					</div>

					<div className="mb-3">
						<label className="block mb-1">Nova senha:</label>
						<input
							type="password"
							value={newPassword}
							onChange={(e) => setNewPassword(e.target.value)}
							className="w-full p-2 border rounded"
						/>
						<button
							onClick={testarResetSenha}
							className="px-4 py-2 bg-teal-600 text-white rounded mt-2 w-full"
							disabled={loading || !resetToken || !newPassword}
						>
							Testar redefinição de senha
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}

export default AuthTestPage;
