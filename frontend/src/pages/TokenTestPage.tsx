import React, { useState, useEffect } from "react";
import useAuth from "../hooks/useAuth";
import api from "../services/api";
import { AxiosResponse } from "axios";

export function TokenTestPage() {
	const { user, isAuthenticated } = useAuth();
	const [requestResults, setRequestResults] = useState<
		Array<{ success: boolean; message: string; time: string }>
	>([]);
	const [tokenInfo, setTokenInfo] = useState<{
		access: string | null;
		refresh: string | null;
	}>({
		access: null,
		refresh: null,
	});
	const [intervalId, setIntervalId] = useState<number | null>(null);
	const [requestInterval, setRequestInterval] = useState(10); // segundos

	// Atualizar informações sobre tokens
	useEffect(() => {
		const updateTokenInfo = () => {
			const accessToken = localStorage.getItem("@payflow:token");
			const refreshToken = localStorage.getItem("@payflow:refresh_token");

			setTokenInfo({
				access: accessToken,
				refresh: refreshToken,
			});
		};

		updateTokenInfo();

		// Atualizar a cada segundo
		const id = window.setInterval(updateTokenInfo, 1000);

		return () => {
			window.clearInterval(id);
		};
	}, []);

	// Fazer uma requisição autenticada
	const makeAuthenticatedRequest = async () => {
		try {
			const now = new Date();
			const timeString = now.toLocaleTimeString();

			const response: AxiosResponse = await api.get("/auth/me");

			// Adicionar resultado
			setRequestResults((prev) => [
				{
					success: true,
					message: `Requisição bem-sucedida: ${JSON.stringify(response.data)}`,
					time: timeString,
				},
				...prev,
			]);
		} catch (error) {
			const now = new Date();
			const timeString = now.toLocaleTimeString();

			setRequestResults((prev) => [
				{
					success: false,
					message: `Erro: ${(error as Error).message}`,
					time: timeString,
				},
				...prev,
			]);
		}
	};

	// Simular um token inválido para forçar refresh
	const forceRefreshToken = async () => {
		try {
			const now = new Date();
			const timeString = now.toLocaleTimeString();

			// Guarda o token original
			const originalToken = localStorage.getItem("@payflow:token");

			// Define um token inválido temporariamente
			localStorage.setItem("@payflow:token", "invalid.token.value");

			try {
				// Faz uma requisição com o token inválido
				// O interceptor deve usar o refresh token para obter um novo token
				const response = await api.get("/auth/me");

				setRequestResults((prev) => [
					{
						success: true,
						message: `Refresh token funcionou! Nova requisição bem-sucedida: ${JSON.stringify(
							response.data
						)}`,
						time: timeString,
					},
					...prev,
				]);
			} catch (error) {
				// Se falhar, restaura o token original (se houver)
				if (originalToken) {
					localStorage.setItem("@payflow:token", originalToken);
				}

				throw error;
			}
		} catch (error) {
			const now = new Date();
			const timeString = now.toLocaleTimeString();

			setRequestResults((prev) => [
				{
					success: false,
					message: `Erro ao testar refresh token: ${(error as Error).message}`,
					time: timeString,
				},
				...prev,
			]);
		}
	};

	// Iniciar/parar requisições automáticas
	const toggleAutoRequests = () => {
		if (intervalId) {
			window.clearInterval(intervalId);
			setIntervalId(null);

			setRequestResults((prev) => [
				{
					success: true,
					message: "Requisições automáticas interrompidas",
					time: new Date().toLocaleTimeString(),
				},
				...prev,
			]);
		} else {
			const id = window.setInterval(() => {
				makeAuthenticatedRequest();
			}, requestInterval * 1000);

			setIntervalId(Number(id));

			setRequestResults((prev) => [
				{
					success: true,
					message: `Requisições automáticas iniciadas (cada ${requestInterval} segundos)`,
					time: new Date().toLocaleTimeString(),
				},
				...prev,
			]);
		}
	};

	// Função para limpar os resultados
	const clearResults = () => {
		setRequestResults([]);
	};

	return (
		<div className="p-6 max-w-4xl mx-auto">
			<h1 className="text-2xl font-bold mb-6">Teste de Tokens e Refresh</h1>

			{/* Status de autenticação */}
			<div className="mb-6 p-4 border rounded bg-gray-50">
				<h2 className="font-bold mb-2">Status de autenticação:</h2>
				<div>Autenticado: {isAuthenticated ? "Sim" : "Não"}</div>
				<div>Usuário: {user ? JSON.stringify(user) : "Nenhum"}</div>
			</div>

			{/* Informações de token */}
			<div className="mb-6 p-4 border rounded bg-blue-50">
				<h2 className="font-bold mb-2">Tokens atuais:</h2>
				<div className="mb-2">
					<div className="font-semibold">Access Token:</div>
					<div className="bg-white p-2 rounded overflow-auto text-xs">
						{tokenInfo.access || "Nenhum token"}
					</div>
				</div>
				<div>
					<div className="font-semibold">Refresh Token:</div>
					<div className="bg-white p-2 rounded overflow-auto text-xs">
						{tokenInfo.refresh || "Nenhum token"}
					</div>
				</div>
			</div>

			{/* Controles */}
			<div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
				<div className="p-4 border rounded">
					<h2 className="font-bold mb-4">Ações de teste:</h2>
					<div className="space-y-3">
						<button
							onClick={makeAuthenticatedRequest}
							className="w-full px-4 py-2 bg-blue-600 text-white rounded"
							disabled={!isAuthenticated}
						>
							Fazer requisição autenticada
						</button>

						<button
							onClick={forceRefreshToken}
							className="w-full px-4 py-2 bg-purple-600 text-white rounded"
							disabled={!tokenInfo.refresh}
						>
							Testar refresh token
						</button>

						<button
							onClick={clearResults}
							className="w-full px-4 py-2 bg-gray-600 text-white rounded"
						>
							Limpar resultados
						</button>
					</div>
				</div>

				<div className="p-4 border rounded">
					<h2 className="font-bold mb-4">Requisições automáticas:</h2>
					<div className="mb-3">
						<label className="block mb-1">Intervalo (segundos):</label>
						<input
							type="number"
							value={requestInterval}
							onChange={(e) => setRequestInterval(Number(e.target.value))}
							min="1"
							className="w-full p-2 border rounded"
						/>
					</div>

					<button
						onClick={toggleAutoRequests}
						className={`w-full px-4 py-2 ${
							intervalId ? "bg-red-600" : "bg-green-600"
						} text-white rounded`}
						disabled={!isAuthenticated}
					>
						{intervalId
							? "Parar requisições automáticas"
							: "Iniciar requisições automáticas"}
					</button>
				</div>
			</div>

			{/* Resultados das requisições */}
			<div className="mb-6 p-4 border rounded">
				<div className="flex justify-between items-center mb-2">
					<h2 className="font-bold">Resultados das requisições:</h2>
					<span className="text-sm text-gray-500">
						{requestResults.length} resultados
					</span>
				</div>

				<div className="max-h-96 overflow-y-auto">
					{requestResults.length === 0 ? (
						<div className="text-gray-500 text-center py-8">
							Nenhum resultado ainda. Faça uma requisição para ver os
							resultados.
						</div>
					) : (
						<ul className="divide-y">
							{requestResults.map((result, index) => (
								<li
									key={index}
									className={`py-2 ${
										result.success ? "text-green-700" : "text-red-700"
									}`}
								>
									<div className="flex justify-between">
										<span className="font-semibold">{result.time}</span>
										<span
											className={`px-2 rounded-full text-sm ${
												result.success ? "bg-green-100" : "bg-red-100"
											}`}
										>
											{result.success ? "Sucesso" : "Erro"}
										</span>
									</div>
									<div className="text-sm mt-1">{result.message}</div>
								</li>
							))}
						</ul>
					)}
				</div>
			</div>
		</div>
	);
}

export default TokenTestPage;
