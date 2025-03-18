import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL || "http://localhost:3333";

const api = axios.create({
	baseURL,
	headers: {
		"Content-Type": "application/json",
	},
});

// Interceptor para adicionar token de autenticação
api.interceptors.request.use(
	(config) => {
		const token = localStorage.getItem("@payflow:token");
		if (token) {
			config.headers.Authorization = `Bearer ${token}`;
		}
		return config;
	},
	(error) => {
		return Promise.reject(error);
	}
);

// Interceptor para tratamento de erros
api.interceptors.response.use(
	(response) => response,
	(error) => {
		if (error.response?.status === 401) {
			// Tratar erro de autenticação
			localStorage.removeItem("@payflow:token");
			// Redirecionar para login
			window.location.href = "/login";
		}
		return Promise.reject(error);
	}
);

export default api;
