import axios, { AxiosError, AxiosResponse } from "axios";
import { Client } from "../types";
import { mockClients } from "../mocks/clients";
import { mockInvoices } from "../mocks/invoices";
import { mockSubscriptions } from "../mocks/subscriptions";
import { mockPaymentMethods } from "../mocks/paymentMethods";

// Constantes para armazenamento de tokens
export const TOKEN_KEY = "@payflow:token";
export const REFRESH_TOKEN_KEY = "@payflow:refresh_token";
export const USER_KEY = "@payflow:user";

const baseURL = import.meta.env.VITE_API_URL || "http://localhost:3333";

const api = axios.create({
	baseURL,
	headers: {
		"Content-Type": "application/json",
	},
});

// Mock para desenvolvimento
const useMockAPI = false;

// Função para criar resposta mockada no formato AxiosResponse
const createMockResponse = <T>(data: T): AxiosResponse<T> => {
	return {
		data,
		status: 200,
		statusText: "OK",
		headers: {},
		config: { headers: {} } as any,
	};
};

// Função para criar erros com formato consistente
const createMockError = (message: string, status: number = 404): Error => {
	const error = new Error(message);
	// Adicionamos a propriedade response para simular resposta da API
	(error as any).response = {
		status,
		data: { message },
	};
	return error;
};

// Funções de gerenciamento de tokens
const getToken = (): string | null => localStorage.getItem(TOKEN_KEY);
const getRefreshToken = (): string | null =>
	localStorage.getItem(REFRESH_TOKEN_KEY);

const setToken = (token: string): void => {
	localStorage.setItem(TOKEN_KEY, token);
};

const setRefreshToken = (token: string): void => {
	localStorage.setItem(REFRESH_TOKEN_KEY, token);
};

const clearTokens = (): void => {
	localStorage.removeItem(TOKEN_KEY);
	localStorage.removeItem(REFRESH_TOKEN_KEY);
	localStorage.removeItem(USER_KEY);
};

// Função para renovar o token usando o refresh token
const refreshAuthToken = async (): Promise<string> => {
	const refreshToken = getRefreshToken();

	if (!refreshToken) {
		throw new Error("No refresh token available");
	}

	try {
		const response = await axios.post(`${baseURL}/auth/refresh-token`, {
			refresh_token: refreshToken,
		});

		const { access_token, refresh_token } = response.data;

		setToken(access_token);
		if (refresh_token) {
			setRefreshToken(refresh_token);
		}

		return access_token;
	} catch (error) {
		clearTokens();
		throw error;
	}
};

// Flag para controlar se já está tentando renovar o token
let isRefreshing = false;
// Armazena requisições que falharam durante refresh do token
let failedQueue: Array<{
	resolve: (token: string) => void;
	reject: (error: Error) => void;
}> = [];

// Processa a fila de requisições após renovação do token
const processQueue = (
	error: Error | null,
	token: string | null = null
): void => {
	failedQueue.forEach((promise) => {
		if (error) {
			promise.reject(error);
		} else if (token) {
			promise.resolve(token);
		}
	});

	failedQueue = [];
};

if (useMockAPI) {
	// Sobrescrever métodos axios com respostas mockadas
	api.get = async <T>(url: string): Promise<AxiosResponse<T>> => {
		await new Promise((resolve) => setTimeout(resolve, 500)); // Simular latência de rede

		// Rotas de clientes
		if (url === "/clients") {
			return createMockResponse<T>(mockClients as unknown as T);
		}

		if (url.startsWith("/clients/")) {
			const parts = url.split("/");
			const id = parts[2];

			// Verificar se é uma subrota (invoices, subscriptions, payment-methods)
			if (parts.length > 3) {
				const resourceType = parts[3];

				// Rota para invoices de um cliente
				if (resourceType === "invoices") {
					const client = mockClients.find((c) => c.id === id);

					if (!client) {
						throw createMockError(`Cliente com ID ${id} não encontrado`);
					}

					const clientInvoices = mockInvoices.filter(
						(invoice) => invoice.clientId === id
					);
					return createMockResponse<T>(clientInvoices as unknown as T);
				}

				// Rota para subscriptions de um cliente
				if (resourceType === "subscriptions") {
					const client = mockClients.find((c) => c.id === id);

					if (!client) {
						throw createMockError(`Cliente com ID ${id} não encontrado`);
					}

					const clientSubscriptions = mockSubscriptions.filter(
						(sub) => sub.clientId === id
					);
					return createMockResponse<T>(clientSubscriptions as unknown as T);
				}

				// Rota para payment-methods de um cliente
				if (resourceType === "payment-methods") {
					const client = mockClients.find((c) => c.id === id);

					if (!client) {
						throw createMockError(`Cliente com ID ${id} não encontrado`);
					}

					const clientPaymentMethods = mockPaymentMethods.filter(
						(pm) => pm.clientId === id
					);
					return createMockResponse<T>(clientPaymentMethods as unknown as T);
				}
			} else {
				// Busca de cliente por id
				const client = mockClients.find((c) => c.id === id);

				if (client) {
					return createMockResponse<T>(client as unknown as T);
				}

				throw createMockError(`Cliente com ID ${id} não encontrado`);
			}
		}

		// Rotas de faturas
		if (url === "/invoices") {
			return createMockResponse<T>(mockInvoices as unknown as T);
		}

		if (url.startsWith("/invoices/")) {
			const parts = url.split("/");
			const id = parts[2];

			const invoice = mockInvoices.find((i) => i.id === id);

			if (invoice) {
				return createMockResponse<T>(invoice as unknown as T);
			}

			throw createMockError(`Fatura com ID ${id} não encontrada`);
		}

		// Rotas de assinaturas
		if (url === "/subscriptions") {
			return createMockResponse<T>(mockSubscriptions as unknown as T);
		}

		if (url.startsWith("/subscriptions/")) {
			const id = url.split("/")[2];
			const subscription = mockSubscriptions.find((s) => s.id === id);

			if (subscription) {
				return createMockResponse<T>(subscription as unknown as T);
			}

			throw createMockError(`Assinatura com ID ${id} não encontrada`);
		}

		// Rotas de métodos de pagamento
		if (url === "/payment-methods") {
			return createMockResponse<T>(mockPaymentMethods as unknown as T);
		}

		if (url.startsWith("/payment-methods/")) {
			const id = url.split("/")[2];
			const paymentMethod = mockPaymentMethods.find((p) => p.id === id);

			if (paymentMethod) {
				return createMockResponse<T>(paymentMethod as unknown as T);
			}

			throw createMockError(`Método de pagamento com ID ${id} não encontrado`);
		}

		throw createMockError("Endpoint não implementado no mock");
	};

	api.post = async <T>(
		url: string,
		data: unknown
	): Promise<AxiosResponse<T>> => {
		await new Promise((resolve) => setTimeout(resolve, 500));

		if (url === "/clients") {
			const newClient: Client = {
				...(data as Partial<Client>),
				id: Math.random().toString(36).substring(2, 9),
				createdAt: new Date().toISOString(),
			};

			mockClients.push(newClient);
			return createMockResponse<T>(newClient as unknown as T);
		}

		throw createMockError("Endpoint não implementado no mock", 501);
	};

	api.put = async <T>(
		url: string,
		data: unknown
	): Promise<AxiosResponse<T>> => {
		await new Promise((resolve) => setTimeout(resolve, 500));

		if (url.startsWith("/clients/")) {
			const id = url.split("/")[2];
			const index = mockClients.findIndex((c) => c.id === id);

			if (index >= 0) {
				const updatedClient = {
					...mockClients[index],
					...(data as Partial<Client>),
				};
				mockClients[index] = updatedClient;
				return createMockResponse<T>(updatedClient as unknown as T);
			}

			throw createMockError(`Cliente com ID ${id} não encontrado`);
		}

		throw createMockError("Endpoint não implementado no mock", 501);
	};

	api.delete = async <T>(url: string): Promise<AxiosResponse<T>> => {
		await new Promise((resolve) => setTimeout(resolve, 500));

		if (url.startsWith("/clients/")) {
			const id = url.split("/")[2];
			const index = mockClients.findIndex((c) => c.id === id);

			if (index >= 0) {
				mockClients.splice(index, 1);
				return createMockResponse<T>({} as T);
			}

			throw createMockError(`Cliente com ID ${id} não encontrado`);
		}

		throw createMockError("Endpoint não implementado no mock", 501);
	};
} else {
	// Interceptor para adicionar token de autenticação
	api.interceptors.request.use(
		(config) => {
			const token = getToken();
			if (token) {
				config.headers.Authorization = `Bearer ${token}`;
			}
			return config;
		},
		(error) => {
			return Promise.reject(error);
		}
	);

	// Interceptor para tratamento de erros e refresh token
	api.interceptors.response.use(
		(response) => response,
		async (error: AxiosError) => {
			// Traduzir mensagens de erro do inglês para o português
			if (error.response?.data?.message) {
				const errorMessage = error.response.data.message;
				const translations: Record<string, string> = {
					"Account not verified. Check your email.":
						"Conta não verificada. Verifique seu email.",
					"Invalid credentials": "Credenciais inválidas",
					"Email already in use": "Email já está em uso",
					"User not found": "Usuário não encontrado",
					"Invalid token": "Token inválido",
					"Token expired": "Token expirado",
					"Password reset required": "Redefinição de senha necessária",
					"Invalid password": "Senha inválida",
					"Request failed with status code 404":
						"Requisição falhou com código 404",
				};

				if (translations[errorMessage]) {
					error.response.data.message = translations[errorMessage];
				}
			}

			// Ignora erros 404 para os endpoints específicos que podem não existir
			if (error.response?.status === 404) {
				const url = error.config?.url || "";

				// Lista de endpoints que podem retornar 404 sem deslogar
				const safeEndpoints = ["/users/", "/auth/me"];

				// Verifica se a URL contém algum dos endpoints seguros
				const isSafeEndpoint = safeEndpoints.some((endpoint) =>
					url.includes(endpoint)
				);

				if (isSafeEndpoint) {
					console.log(`[api] Ignorando erro 404 para endpoint seguro: ${url}`);
					return Promise.reject(error);
				}
			}

			// Verifica se é erro de autenticação e se temos refresh token
			if (
				error.response?.status === 401 &&
				getRefreshToken() &&
				// Evitar loop infinito no endpoint de refresh
				!error.config?.url?.includes("/auth/refresh-token")
			) {
				// Se não estiver já tentando renovar o token
				if (!isRefreshing) {
					isRefreshing = true;

					try {
						// Tenta renovar o token
						const newToken = await refreshAuthToken();

						// Se conseguiu renovar, processa a fila com o novo token
						processQueue(null, newToken);

						// Recria a requisição original com o novo token
						const originalRequest = error.config;
						if (originalRequest && originalRequest.headers) {
							originalRequest.headers.Authorization = `Bearer ${newToken}`;
							return api(originalRequest);
						}
					} catch (refreshError) {
						// Se não conseguiu renovar, processa a fila com erro
						processQueue(refreshError as Error);

						// Limpa tokens e redireciona para login
						clearTokens();
						redirectToLogin();

						return Promise.reject(refreshError);
					} finally {
						isRefreshing = false;
					}
				} else {
					// Se já está renovando, adiciona à fila para ser processada depois
					return new Promise((resolve, reject) => {
						failedQueue.push({
							resolve: (token: string) => {
								if (error.config && error.config.headers) {
									error.config.headers.Authorization = `Bearer ${token}`;
									resolve(api(error.config));
								}
							},
							reject: (err: Error) => {
								reject(err);
							},
						});
					});
				}
			}

			// Se for erro 403 (Forbidden), apenas rejeita
			if (error.response?.status === 403) {
				console.error(
					"Acesso negado: O usuário não tem permissão para este recurso"
				);
			}

			// Modificado: Se for erro 401, apenas limpa tokens e redireciona se estiver em URLs protegidas
			if (error.response?.status === 401 && !getRefreshToken()) {
				// Lista de rotas públicas que não devem causar redirecionamento para o login
				const publicRoutes = [
					"/login",
					"/register",
					"/forgot-password",
					"/reset-password",
				];

				// Verifica se estamos em uma rota pública
				const isPublicRoute = publicRoutes.some((route) =>
					window.location.href.includes(route)
				);

				if (!isPublicRoute) {
					console.log(
						"[api] Usuário não autenticado em rota protegida, redirecionando para login"
					);
					clearTokens();
					redirectToLogin();
				} else {
					console.log("[api] Erro 401 em rota pública, não redirecionando");
				}
			}

			return Promise.reject(error);
		}
	);
}

// Função para redirecionar para a página de login
function redirectToLogin() {
	// Se não estiver na página de login ou registro, redireciona
	if (
		!window.location.href.includes("/login") &&
		!window.location.href.includes("/register")
	) {
		// Salva o caminho atual para voltar depois do login
		sessionStorage.setItem(
			"@payflow:redirect_after_login",
			window.location.pathname
		);
		window.location.href = "/login";
	}
}

export { getToken, setToken, getRefreshToken, setRefreshToken, clearTokens };
export default api;
