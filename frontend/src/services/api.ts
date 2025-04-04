import axios, { AxiosError, AxiosInstance } from "axios";
import { queryClient } from "./queryClient";

// Constantes
export const TOKEN_KEY = "@payflow:token";
export const REFRESH_TOKEN_KEY = "@payflow:refresh_token";
export const USER_KEY = "@payflow:user";

// URL base da API
const baseURL = import.meta.env.VITE_API_URL || "http://localhost:3333";

// Funções de token
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const getRefreshToken = () => localStorage.getItem(REFRESH_TOKEN_KEY);
export const setToken = (token: string) =>
	localStorage.setItem(TOKEN_KEY, token);
export const setRefreshToken = (token: string) =>
	localStorage.setItem(REFRESH_TOKEN_KEY, token);
export const clearTokens = () => {
	localStorage.removeItem(TOKEN_KEY);
	localStorage.removeItem(REFRESH_TOKEN_KEY);
	localStorage.removeItem(USER_KEY);
	queryClient.clear(); // Limpa o cache do React Query
};

// Instância do axios
const api: AxiosInstance = axios.create({
	baseURL,
	headers: {
		"Content-Type": "application/json",
	},
});

// Controle de refresh token
let isRefreshing = false;
let failedQueue: Array<{
	resolve: (token: string) => void;
	reject: (error: Error) => void;
}> = [];

const processQueue = (error: Error | null, token: string | null = null) => {
	failedQueue.forEach((promise) => {
		if (error) promise.reject(error);
		else if (token) promise.resolve(token);
	});
	failedQueue = [];
};

// Função de refresh token
export const refreshAuthToken = async (): Promise<string> => {
	try {
		const refreshToken = getRefreshToken();
		if (!refreshToken) throw new Error("Refresh token não disponível");

		const response = await axios.post<{
			access_token: string;
			refresh_token?: string;
		}>(`${baseURL}/auth/refresh-token`, { refresh_token: refreshToken });

		const { access_token, refresh_token } = response.data;
		setToken(access_token);
		if (refresh_token) setRefreshToken(refresh_token);

		return access_token;
	} catch (error) {
		clearTokens();
		throw error;
	}
};

// Interceptor de requisição
api.interceptors.request.use(
	(config) => {
		const token = getToken();
		if (token) config.headers.Authorization = `Bearer ${token}`;
		return config;
	},
	(error) => Promise.reject(error)
);

// Interceptor de resposta
api.interceptors.response.use(
	(response) => response,
	async (error: AxiosError) => {
		const originalRequest = error.config;

		// Tratamento de erro 401 (Unauthorized)
		if (
			error.response?.status === 401 &&
			getRefreshToken() &&
			originalRequest
		) {
			if (!isRefreshing) {
				isRefreshing = true;
				try {
					const newToken = await refreshAuthToken();
					processQueue(null, newToken);

					if (originalRequest.headers) {
						originalRequest.headers.Authorization = `Bearer ${newToken}`;
						return axios(originalRequest);
					}
				} catch (refreshError) {
					processQueue(refreshError as Error);
					handleAuthError();
					return Promise.reject(refreshError);
				} finally {
					isRefreshing = false;
				}
			}

			return new Promise((resolve, reject) => {
				failedQueue.push({
					resolve: (token: string) => {
						if (originalRequest.headers) {
							originalRequest.headers.Authorization = `Bearer ${token}`;
							resolve(axios(originalRequest));
						}
					},
					reject: (err: Error) => reject(err),
				});
			});
		}

		// Outros erros de autenticação
		if (error.response?.status === 401) {
			handleAuthError();
		}

		return Promise.reject(error);
	}
);

// Função para lidar com erros de autenticação
const handleAuthError = () => {
	clearTokens();
	const isPublicRoute = [
		"/login",
		"/register",
		"/forgot-password",
		"/reset-password",
	].some((route) => window.location.pathname.includes(route));

	if (!isPublicRoute) {
		sessionStorage.setItem(
			"@payflow:redirect_after_login",
			window.location.pathname
		);
		window.location.href = "/login";
	}
};

// Função para traduzir mensagens de erro
export const translateErrorMessage = (message: string): string => {
	const translations: Record<string, string> = {
		"Account not verified": "Conta não verificada",
		"Invalid credentials": "Credenciais inválidas",
		"Email already in use": "Email já está em uso",
		"User not found": "Usuário não encontrado",
		"Invalid token": "Token inválido",
		"Token expired": "Token expirado",
	};
	return translations[message] || message;
};

export default api;
