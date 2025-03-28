import axios, {
	AxiosError,
	AxiosInstance,
	AxiosRequestConfig,
	AxiosResponse,
} from "axios";
import { Client, Invoice, ApiResponse } from "../types";
import { mockClients } from "../mocks/clients";
import { mockInvoices } from "../mocks/invoices";
import { mockSubscriptions } from "../mocks/subscriptions";
import { mockPaymentMethods } from "../mocks/paymentMethods";

// Constantes para armazenamento de tokens
export const TOKEN_KEY = "@payflow:token";
export const REFRESH_TOKEN_KEY = "@payflow:refresh_token";
export const USER_KEY = "@payflow:user";

// URL base da API
const baseURL = import.meta.env.VITE_API_URL || "http://localhost:3333";

/**
 * Instância configurada do axios para requisições à API
 */
const api: AxiosInstance = axios.create({
	baseURL,
	headers: {
		"Content-Type": "application/json",
	},
});

// Funções de gerenciamento de tokens
export const getToken = (): string | null => localStorage.getItem(TOKEN_KEY);
export const getRefreshToken = (): string | null =>
	localStorage.getItem(REFRESH_TOKEN_KEY);
export const setToken = (token: string): void =>
	localStorage.setItem(TOKEN_KEY, token);
export const setRefreshToken = (token: string): void =>
	localStorage.setItem(REFRESH_TOKEN_KEY, token);
export const clearTokens = (): void => {
	localStorage.removeItem(TOKEN_KEY);
	localStorage.removeItem(REFRESH_TOKEN_KEY);
	localStorage.removeItem(USER_KEY);
};

// Variáveis para controle de refresh token
let isRefreshing = false;
interface QueueItem {
	resolve: (token: string) => void;
	reject: (error: Error) => void;
}
let failedQueue: QueueItem[] = [];

/**
 * Processa a fila de requisições após renovação do token
 */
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

/**
 * Função para renovar o token usando o refresh token
 */
export const refreshAuthToken = async (): Promise<string> => {
	const refreshToken = getRefreshToken();

	if (!refreshToken) {
		throw new Error("Nenhum refresh token disponível");
	}

	try {
		const response = await axios.post<{
			access_token: string;
			refresh_token?: string;
		}>(`${baseURL}/auth/refresh-token`, {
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

// Flag para usar mock API (versão de desenvolvimento apenas)
const useMockAPI = import.meta.env.VITE_USE_MOCK_API === "true";

if (useMockAPI) {
	console.warn(
		"[api] ATENÇÃO: Usando API mockada! Os dados não são reais e não serão persistidos."
	);
}

// Interceptor para adicionar token de autenticação
api.interceptors.request.use(
	(config) => {
		const token = getToken();
		if (token) {
			config.headers.Authorization = `Bearer ${token}`;
			console.log(`[api] Enviando requisição para ${config.url} com token`);
		} else {
			console.log(`[api] Enviando requisição para ${config.url} sem token`);
		}
		return config;
	},
	(error) => {
		console.error("[api] Erro no interceptor de requisição:", error);
		return Promise.reject(error);
	}
);

// Interceptor para tratamento de erros e refresh token
api.interceptors.response.use(
	(response) => response,
	async (error: AxiosError) => {
		// Melhor tratamento para o erro
		const errorData = {
			url: error.config?.url,
			status: error.response?.status,
			data: error.response?.data,
		};
		console.log("[api interceptor] Erro na requisição:", errorData);

		// Traduzir mensagens de erro do inglês para o português
		if (error.response?.data && typeof error.response.data === "object") {
			const errorResponse = error.response.data as Record<string, unknown>;
			if (typeof errorResponse.message === "string") {
				const errorMessage = errorResponse.message;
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
					errorResponse.message = translations[errorMessage];
				}
			}
		}

		// Ignora erros 404 para os endpoints específicos que podem não existir
		if (error.response?.status === 404) {
			const url = error.config?.url || "";

			// Lista de endpoints que podem retornar 404 sem deslogar
			const safeEndpoints = ["/users/", "/auth/verify"];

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
			console.log("[api] Detectado erro 401 com refresh token disponível");

			// Se não estiver já tentando renovar o token
			if (!isRefreshing) {
				console.log("[api] Iniciando processo de refresh token");
				isRefreshing = true;

				try {
					// Tenta renovar o token
					const newToken = await refreshAuthToken();
					console.log("[api] Token renovado com sucesso");

					// Se conseguiu renovar, processa a fila com o novo token
					processQueue(null, newToken);

					// Recria a requisição original com o novo token
					const originalRequest = error.config;
					if (originalRequest && originalRequest.headers) {
						originalRequest.headers.Authorization = `Bearer ${newToken}`;
						console.log("[api] Repetindo requisição original com novo token");
						return axios(originalRequest);
					}
				} catch (refreshError) {
					console.error("[api] Erro ao renovar token:", refreshError);
					// Se não conseguiu renovar, processa a fila com erro
					processQueue(refreshError as Error);

					// Limpa tokens e redireciona para login
					console.log("[api] Limpando tokens após falha no refresh");
					clearTokens();
					console.log("[api] Redirecionando para login após falha no refresh");
					redirectToLogin();

					return Promise.reject(refreshError);
				} finally {
					isRefreshing = false;
				}
			} else {
				console.log(
					"[api] Adicionando requisição à fila de espera para refresh token"
				);
				// Se já está renovando, adiciona à fila para ser processada depois
				return new Promise<AxiosResponse>((resolve, reject) => {
					failedQueue.push({
						resolve: (token: string) => {
							if (error.config && error.config.headers) {
								error.config.headers.Authorization = `Bearer ${token}`;
								resolve(axios(error.config));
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
				"[api] Acesso negado: O usuário não tem permissão para este recurso"
			);
		}

		// Modificado: Se for erro 401, apenas limpa tokens e redireciona se estiver em URLs protegidas
		if (error.response?.status === 401 && !getRefreshToken()) {
			console.log("[api] Detectado erro 401 sem refresh token disponível");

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
				console.log("[api] URL atual:", window.location.href);
				console.log("[api] Token presente:", getToken() ? "Sim" : "Não");

				clearTokens();
				redirectToLogin();
			} else {
				console.log("[api] Erro 401 em rota pública, não redirecionando");
			}
		}

		return Promise.reject(error);
	}
);

/**
 * Função para redirecionar para a página de login
 */
function redirectToLogin(): void {
	console.log("[api] Executando redirectToLogin");
	console.log("[api] URL atual:", window.location.href);

	// Se não estiver na página de login ou registro, redireciona
	if (
		!window.location.href.includes("/login") &&
		!window.location.href.includes("/register")
	) {
		console.log("[api] Salvando caminho atual e redirecionando para /login");
		// Salva o caminho atual para voltar depois do login
		sessionStorage.setItem(
			"@payflow:redirect_after_login",
			window.location.pathname
		);

		// Use um pequeno atraso para garantir que os logs sejam impressos
		setTimeout(() => {
			window.location.href = "/login";
		}, 100);
	} else {
		console.log("[api] Já está na página de login, não redirecionando");
	}
}

export default api;

/**
 * NOTA SOBRE MOCKS:
 *
 * Os mocks foram removidos deste arquivo. Se você precisar usar dados mockados,
 * considere as opções abaixo:
 *
 * 1. Use Mock Service Worker (MSW): https://mswjs.io/
 *    Uma biblioteca moderna para simular respostas de API de forma mais robusta
 *
 * 2. Use o padrão de injeção de dependência, permitindo injetar implementações
 *    mock dos serviços em ambiente de desenvolvimento
 *
 * 3. Crie uma implementação de API separada para testes:
 *    - frontend/src/services/api.ts (implementação real)
 *    - frontend/src/services/mockApi.ts (implementação de mock)
 *
 * 4. Se realmente necessário manter o código de mock inline,
 *    considere movê-lo para um arquivo separado, por exemplo:
 *    - frontend/src/mocks/mockApiHandler.ts
 */
