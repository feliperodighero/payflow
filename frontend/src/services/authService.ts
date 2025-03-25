import api, {
	getToken,
	setToken,
	getRefreshToken,
	setRefreshToken,
	clearTokens,
	USER_KEY,
} from "./api";

// Tipos
export interface AuthCredentials {
	email: string;
	password: string;
}

export interface SignupData extends AuthCredentials {
	first_name?: string;
	last_name?: string;
}

export interface AuthResponse {
	access_token: string;
	refresh_token?: string;
	user?: User;
}

export interface User {
	id: string;
	email: string;
	first_name?: string;
	last_name?: string;
	role?: string;
	is_verified?: boolean;
}

export interface ApiResponse {
	message: string;
	[key: string]: unknown;
}

/**
 * Serviço responsável pela autenticação e gerenciamento de tokens
 */
class AuthService {
	/**
	 * Faz login do usuário
	 */
	async login(credentials: AuthCredentials): Promise<AuthResponse> {
		const response = await api.post<AuthResponse>("/auth/login", credentials);
		const { access_token, refresh_token, user } = response.data;

		// Salva o token no localStorage
		setToken(access_token);

		// Se houver refresh token, salva também
		if (refresh_token) {
			setRefreshToken(refresh_token);
		}

		// Se a API retornar dados do usuário, salva no localStorage
		if (user) {
			this.setUser(user);
		}

		return response.data;
	}

	/**
	 * Cadastra um novo usuário
	 */
	async signup(data: SignupData): Promise<ApiResponse> {
		const response = await api.post<ApiResponse>("/auth/signup", data);
		return response.data;
	}

	/**
	 * Faz logout do usuário
	 */
	async logout(): Promise<void> {
		try {
			// Chama o endpoint de logout no backend
			await api.post("/auth/logout");
		} catch (error: unknown) {
			console.error("Erro ao fazer logout:", error);
		} finally {
			// Mesmo com erro, remove os dados locais
			this.clearAuth();
		}
	}

	/**
	 * Verifica se o usuário está autenticado
	 */
	isAuthenticated(): boolean {
		return !!getToken();
	}

	/**
	 * Recupera o token do localStorage
	 */
	getToken(): string | null {
		return getToken();
	}

	/**
	 * Recupera o refresh token do localStorage
	 */
	getRefreshToken(): string | null {
		return getRefreshToken();
	}

	/**
	 * Salva os dados do usuário no localStorage
	 */
	setUser(user: User): void {
		localStorage.setItem(USER_KEY, JSON.stringify(user));
	}

	/**
	 * Recupera os dados do usuário do localStorage
	 */
	getUser(): User | null {
		const user = localStorage.getItem(USER_KEY);
		return user ? JSON.parse(user) : null;
	}

	/**
	 * Limpa os dados de autenticação do localStorage
	 */
	clearAuth(): void {
		clearTokens();
	}

	/**
	 * Verifica se um email já está em uso
	 */
	async checkEmailExists(email: string): Promise<boolean> {
		try {
			await api.post("/auth/check-email", { email });
			return true; // Email existe
		} catch {
			return false; // Email não existe ou ocorreu um erro
		}
	}

	/**
	 * Valida o token de confirmação de email
	 */
	async validateEmail(email: string, token: string): Promise<ApiResponse> {
		const response = await api.get<ApiResponse>(
			`/auth/validate?email=${email}&token=${token}`
		);
		return response.data;
	}

	/**
	 * Solicita reenvio do email de verificação
	 */
	async resendVerificationEmail(email: string): Promise<ApiResponse> {
		// TODO: quando o endpoint estiver disponível no backend, implementar a chamada real
		// const response = await api.post<ApiResponse>("/auth/resend-verification", { email });

		// Por enquanto, retornar uma resposta simulada após um delay
		await new Promise((resolve) => setTimeout(resolve, 1000));

		console.log(`Simulando reenvio de email para: ${email}`);

		return {
			message:
				"Email de verificação reenviado com sucesso. Por favor, verifique sua caixa de entrada.",
		};
	}

	/**
	 * Solicita recuperação de senha
	 */
	async forgotPassword(email: string): Promise<ApiResponse> {
		const response = await api.post<ApiResponse>("/auth/forgot-password", {
			email,
		});
		return response.data;
	}

	/**
	 * Redefine a senha com o token recebido por email
	 */
	async resetPassword(
		token: string,
		newPassword: string
	): Promise<ApiResponse> {
		const response = await api.post<ApiResponse>("/auth/reset-password", {
			token,
			password: newPassword,
		});
		return response.data;
	}

	/**
	 * Verifica e atualiza a sessão, geralmente chamado ao iniciar a aplicação
	 */
	async checkSession(): Promise<boolean> {
		const token = getToken();
		const refreshToken = getRefreshToken();

		if (!token) {
			return false;
		}

		try {
			// Atualizado para usar os dados retornados pelo endpoint /auth/verify
			const response = await api.get("/auth/verify");
			const { user, isAuthenticated } = response.data;

			// Atualiza os dados do usuário no localStorage
			if (user && isAuthenticated) {
				this.setUser(user);
			}

			return isAuthenticated;
		} catch {
			// Se token inválido mas temos refresh token, o interceptor
			// já deve ter cuidado da renovação
			if (refreshToken) {
				return !!getToken();
			}

			this.clearAuth();
			return false;
		}
	}
}

export default new AuthService();
