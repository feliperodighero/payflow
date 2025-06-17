import { jwtDecode } from "jwt-decode";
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
	needsOrganization: boolean;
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

// Interface para o payload do JWT
export interface JwtPayload {
	sub: string; // O backend usa 'sub' para o ID do usuário (padrão JWT)
	email: string;
	role?: string;
	organizationId?: string; // Backend usa 'organizationId' em vez de 'org_id'
	first_name?: string;
	last_name?: string;
	exp?: number;
	iat?: number;
}

/**
 * Serviço responsável pela autenticação e gerenciamento de tokens
 */
class AuthService {
	/**
	 * Faz login do usuário
	 */
	async login(credentials: AuthCredentials): Promise<AuthResponse> {
		console.log("[authService] Iniciando login com email:", credentials.email);

		const response = await api.post<AuthResponse>("/auth/login", credentials);
		const { access_token, needsOrganization, refresh_token, user } =
			response.data;

		console.log(
			"[authService] Resposta de login completa:",
			JSON.stringify(response.data, null, 2)
		);
		console.log("[authService] Token recebido:", access_token ? "Sim" : "Não");
		console.log(
			"[authService] Refresh token recebido:",
			refresh_token ? "Sim" : "Não"
		);
		console.log("[authService] Dados do usuário retornados pelo login:", user);

		// Verifica formato do token antes de salvar
		if (access_token) {
			if (!this.isValidJwt(access_token)) {
				console.error(
					"[authService] Token recebido não tem formato JWT válido:",
					access_token
				);
			} else {
				console.log("[authService] Token tem formato JWT válido");
			}
		}

		// Salva o token no localStorage
		setToken(access_token);

		// Se houver refresh token, salva também
		if (refresh_token) {
			setRefreshToken(refresh_token);
		}

		// Se a API retornar dados do usuário, normaliza e salva no localStorage
		if (user) {
			const normalizedUser = this.normalizeUser(user);
			console.log(
				"[authService] Dados do usuário normalizados:",
				normalizedUser
			);
			this.setUser(normalizedUser);
		} else {
			// Se não recebemos dados do usuário no login, vamos tentar obter pelo /auth/verify
			console.log(
				"[authService] Sem dados de usuário no login, tentando obter via /auth/verify"
			);
			try {
				await this.checkSession();
			} catch (error) {
				console.error(
					"[authService] Erro ao tentar obter dados do usuário após login:",
					error
				);
			}
		}

		// Depura token após login completo
		this.debugToken();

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
	 * Inicia o fluxo de autenticação com Google OAuth
	 */
	initiateGoogleOAuth(): void {
		// Redireciona para o endpoint de OAuth do backend
		const backendUrl = process.env.REACT_APP_API_URL || "http://localhost:3001";
		window.location.href = `${backendUrl}/auth/google`;
	}

	/**
	 * Inicia o fluxo de autenticação com Apple OAuth
	 * Nota: Esta implementação é um placeholder - Apple OAuth requer configuração específica
	 */
	initiateAppleOAuth(): void {
		// TODO: Implementar Apple OAuth quando necessário
		console.warn("Apple OAuth não implementado ainda");
		// const backendUrl = process.env.REACT_APP_API_URL || 'http://localhost:3001';
		// window.location.href = `${backendUrl}/auth/apple`;
	}

	/**
	 * Processa o callback do OAuth (Google/Apple)
	 * Esta função deve ser chamada quando o usuário retorna do provedor OAuth
	 */
	async handleOAuthCallback(): Promise<{
		success: boolean;
		token?: string;
		error?: string;
	}> {
		try {
			// Verifica se há um token nos cookies (definido pelo backend após OAuth bem-sucedido)
			const cookies = document.cookie.split(";");
			let accessToken = null;

			for (const cookie of cookies) {
				const [name, value] = cookie.trim().split("=");
				if (name === "access_token") {
					accessToken = decodeURIComponent(value);
					break;
				}
			}

			if (accessToken) {
				// Salva o token
				setToken(accessToken);

				// Remove o cookie (já que agora está no localStorage)
				document.cookie =
					"access_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";

				// Verifica a sessão para obter dados do usuário
				const isValid = await this.checkSession();

				if (isValid) {
					return { success: true, token: accessToken };
				} else {
					return {
						success: false,
						error: "Falha ao validar sessão após OAuth",
					};
				}
			} else {
				return { success: false, error: "Token não encontrado após OAuth" };
			}
		} catch (error) {
			console.error("[authService] Erro ao processar callback OAuth:", error);
			return { success: false, error: "Erro ao processar autenticação OAuth" };
		}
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
		console.log("[authService] Salvando dados do usuário:", user);
		localStorage.setItem(USER_KEY, JSON.stringify(user));
	}

	/**
	 * Recupera os dados do usuário do localStorage
	 */
	getUser(): User | null {
		const user = localStorage.getItem(USER_KEY);
		const parsedUser = user ? JSON.parse(user) : null;
		console.log("[authService] Dados do usuário recuperados:", parsedUser);
		return parsedUser;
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
	 * Reenvia o email de verificação para um usuário
	 */
	async resendVerificationEmail(email: string): Promise<ApiResponse> {
		const response = await api.post<ApiResponse>("/auth/resend-verification", {
			email,
		});
		return response.data;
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
			console.log("[authService] Nenhum token encontrado");
			return false;
		}

		// Verificar formato do token antes de prosseguir
		if (!this.isValidJwt(token)) {
			console.error(
				"[authService] Token encontrado mas formato inválido:",
				token
			);
			this.clearAuth();
			return false;
		}

		try {
			// Atualizado para usar os dados retornados pelo endpoint /auth/verify
			console.log("[authService] Verificando token com /auth/verify");
			console.log("[authService] Token enviado:", token);
			console.log("[authService] Cabeçalho de autorização:", `Bearer ${token}`);

			const response = await api.get("/auth/verify");
			console.log(
				"[authService] Resposta completa de verify:",
				JSON.stringify(response.data, null, 2)
			);
			const { user, isAuthenticated } = response.data;

			console.log(
				"[authService] isAuthenticated da resposta:",
				isAuthenticated
			);
			console.log("[authService] Usuário da resposta:", user);

			// Atualiza os dados do usuário no localStorage
			if (user && isAuthenticated) {
				console.log(
					"[authService] Usuário recebido na resposta:",
					JSON.stringify(user, null, 2)
				);

				// Salva os dados do usuário no localStorage
				localStorage.setItem(USER_KEY, JSON.stringify(user));
				return true;
			}

			// Se não houver usuário ou não estiver autenticado, limpa os dados
			this.clearAuth();
			return false;
		} catch (error) {
			console.error("[authService] Erro ao verificar sessão:", error);
			this.clearAuth();
			return false;
		}
	}

	/**
	 * Verifica e tenta renovar o token especificamente para operações que exigem organizationId
	 * Este método é especialmente útil para rotas que exigem que o usuário esteja vinculado a uma organização
	 * @param response Objeto contendo flags de controle
	 * @param shouldRedirect Se verdadeiro, redireciona para a página de escolha de organização se não tiver acesso
	 */
	async checkOrganizationAccess(
		response: { needsOrganization: boolean },
		shouldRedirect: boolean = true
	): Promise<boolean> {
		console.log("[authService] Verificando acesso à organização");

		// Verificar se há token
		const token = this.getToken();
		if (!token) {
			console.log("[authService] Sem token, acesso à organização negado");
			return false;
		}

		// Decodificar token para verificar organizationId
		const decodedToken = this.decodeToken();
		const hasValidOrgId =
			decodedToken?.organizationId &&
			decodedToken.organizationId !== "null" &&
			decodedToken.organizationId !== "undefined" &&
			decodedToken.organizationId !== undefined &&
			decodedToken.organizationId !== null;

		if (hasValidOrgId) {
			console.log(
				"[authService] Token já contém organizationId válido:",
				decodedToken.organizationId
			);
			return true;
		}

		// Verificar se precisa redirecionar
		const needsRedirect =
			response.needsOrganization ||
			decodedToken?.organizationId === "null" ||
			decodedToken?.organizationId === "undefined" ||
			decodedToken?.organizationId === null ||
			decodedToken?.organizationId === undefined;

		if (needsRedirect && shouldRedirect) {
			// Evitar redirecionamento em loop verificando a URL atual
			const currentPath = window.location.pathname;
			if (
				currentPath !== "/organization/choose" &&
				currentPath !== "/organization/create" &&
				currentPath !== "/organization/join"
			) {
				console.log(
					"[authService] Token não contém organizationId válido, enviando para escolher opções de organização"
				);
				console.log(
					"[authService] Redirecionando para a página de escolha de organização"
				);
				window.location.href = "/organization/choose"; // Redireciona para a página de escolha de organização
				return false;
			}
		}

		console.log(
			"[authService] Token não contém organizationId, tentando renovar"
		);

		// Se não tiver organizationId, tentar obter informações completas do usuário
		try {
			// Tentar renovar o token via refresh
			const refreshToken = this.getRefreshToken();

			if (refreshToken) {
				console.log(
					"[authService] Tentando renovar token usando refresh token"
				);
				try {
					// Tenta renovar o token com o refresh token
					const response = await api.post<{
						access_token: string;
						refresh_token?: string;
					}>(`/auth/refresh-token`, {
						refresh_token: refreshToken,
					});

					if (response.data.access_token) {
						// Salva o novo token
						setToken(response.data.access_token);
						if (response.data.refresh_token) {
							setRefreshToken(response.data.refresh_token);
						}

						// Verifica se o novo token tem organizationId
						const newToken = this.decodeToken();
						if (
							newToken?.organizationId &&
							newToken.organizationId !== "null" &&
							newToken.organizationId !== "undefined"
						) {
							console.log(
								"[authService] Novo token obtido com organizationId válido:",
								newToken.organizationId
							);
							return true;
						} else {
							console.log(
								"[authService] Novo token obtido mas sem organizationId válido"
							);
						}
					}
				} catch (refreshError) {
					console.error("[authService] Erro ao renovar token:", refreshError);
				}
			}

			// Se o refresh token não funcionou, tentar verificar a sessão via /auth/verify
			console.log(
				"[authService] Tentando obter informações do usuário via /auth/verify"
			);
			try {
				// Usa o método checkSession para validar o token e obter dados atualizados
				const isValidSession = await this.checkSession();

				if (isValidSession) {
					// Verifica novamente se o token agora tem organizationId
					const updatedToken = this.decodeToken();
					if (
						updatedToken?.organizationId &&
						updatedToken.organizationId !== "null" &&
						updatedToken.organizationId !== "undefined"
					) {
						console.log(
							"[authService] Novo token após checkSession contém organizationId válido:",
							updatedToken.organizationId
						);
						return true;
					} else {
						console.log(
							"[authService] Token verificado, mas sem organizationId válido"
						);
					}
				} else {
					console.log("[authService] Sessão inválida após verificação");
				}
			} catch (verifyError) {
				console.error("[authService] Erro ao verificar sessão:", verifyError);
			}

			// Como última tentativa, verificar se o usuário local tem alguma informação sobre organização
			interface UserWithOrganization {
				id: string;
				email: string;
				organization?: {
					id: string;
				};
			}

			const currentUser = this.getUser() as UserWithOrganization;
			if (
				currentUser?.organization?.id &&
				currentUser.organization.id !== "null" &&
				currentUser.organization.id !== "undefined"
			) {
				console.log(
					"[authService] Usando organização válida dos dados locais do usuário:",
					currentUser.organization.id
				);
				return true;
			}

			console.log(
				"[authService] Não foi possível obter organizationId, acesso negado"
			);
			return false;
		} catch (error) {
			console.error(
				"[authService] Erro ao verificar acesso à organização:",
				error
			);
			return false;
		}
	}

	private normalizeUser(userData: unknown): User {
		try {
			// Se userData for string (apenas ID)
			if (typeof userData === "string") {
				// Tentar usar dados do localStorage se possível
				const storedUser = this.getUser();
				if (storedUser && storedUser.id === userData) {
					return storedUser;
				}

				// Caso contrário, retornar objeto mínimo
				return {
					id: userData,
					email: "",
				};
			}

			// Verificamos se userData é um objeto e tem as propriedades esperadas
			if (userData && typeof userData === "object") {
				const userObj = userData as Record<string, unknown>;

				return {
					id: typeof userObj.id === "string" ? userObj.id : "unknown",
					email: typeof userObj.email === "string" ? userObj.email : "",
					first_name:
						typeof userObj.first_name === "string"
							? userObj.first_name
							: typeof userObj.firstName === "string"
							? userObj.firstName
							: "",
					last_name:
						typeof userObj.last_name === "string"
							? userObj.last_name
							: typeof userObj.lastName === "string"
							? userObj.lastName
							: "",
					role: typeof userObj.role === "string" ? userObj.role : "user",
					is_verified:
						typeof userObj.is_verified === "boolean"
							? userObj.is_verified
							: typeof userObj.isVerified === "boolean"
							? userObj.isVerified
							: false,
				};
			}

			// Fallback para objeto mínimo
			return {
				id: "unknown",
				email: "",
			};
		} catch (error) {
			console.error(
				"[authService] Erro ao normalizar dados do usuário:",
				error
			);
			// Em caso de erro, retornar objeto mínimo
			return {
				id: typeof userData === "string" ? userData : "unknown",
				email: "",
			};
		}
	}

	/**
	 * Decodifica o token JWT e retorna as informações do usuário
	 */
	decodeToken(): JwtPayload | null {
		const token = getToken();
		if (!token) return null;

		try {
			const decoded = jwtDecode<JwtPayload>(token);
			console.log("[authService] Token decodificado:", decoded);
			// Verifica se tem os campos esperados e alerta caso não tenha
			if (!decoded.sub) {
				console.warn(
					"[authService] Token não contém campo 'sub' (ID do usuário)"
				);
			}
			if (!decoded.email) {
				console.warn("[authService] Token não contém campo 'email'");
			}
			return decoded;
		} catch (error) {
			console.error("[authService] Erro ao decodificar token:", error);
			return null;
		}
	}

	/**
	 * Método para depuração do token atual
	 */
	debugToken(): void {
		const token = getToken();
		if (!token) {
			console.log("[authService] Depuração: Nenhum token encontrado");
			return;
		}

		console.log("[authService] Depuração: Token bruto", token);

		// Tenta decodificar o token manualmente para diagnosticar problemas
		try {
			// Divide o token em suas partes (header, payload, signature)
			const parts = token.split(".");
			if (parts.length !== 3) {
				console.error(
					"[authService] Depuração: Token não tem formato válido de JWT (deve ter 3 partes)"
				);
				return;
			}

			// Decodifica o payload para verificar sua estrutura
			try {
				const payloadBase64 = parts[1];
				const decodedPayload = JSON.parse(atob(payloadBase64));
				console.log(
					"[authService] Depuração: Payload decodificado manualmente:",
					decodedPayload
				);

				// Lista todos os campos presentes no payload
				console.log(
					"[authService] Depuração: Campos do payload:",
					Object.keys(decodedPayload)
				);
			} catch (innerError) {
				console.error(
					"[authService] Depuração: Erro ao decodificar payload:",
					innerError
				);
			}

			// Tenta decodificar com a biblioteca
			const decodedWithLib = this.decodeToken();
			console.log(
				"[authService] Depuração: Decodificado com biblioteca:",
				decodedWithLib
			);
		} catch (error) {
			console.error("[authService] Depuração: Erro ao analisar token:", error);
		}
	}

	/**
	 * Retorna as informações completas do usuário combinando dados do localStorage e token
	 */
	getUserInfo(): User | null {
		// Obter usuário do localStorage
		const storedUser = this.getUser();

		// Decodificar token para obter dados adicionais
		const tokenPayload = this.decodeToken();

		// Se não temos nem usuário armazenado nem payload do token, retorna null
		if (!storedUser && !tokenPayload) return null;

		// Se temos apenas o token payload, construir um objeto de usuário básico
		if (!storedUser && tokenPayload) {
			const user: User = {
				id: tokenPayload.sub, // Usa sub do payload como ID do usuário
				email: tokenPayload.email,
				first_name: tokenPayload.first_name || "",
				last_name: tokenPayload.last_name || "",
				role: tokenPayload.role || "",
			};

			// Salvar no localStorage para uso futuro
			this.setUser(user);
			return user;
		}

		// Se temos ambos, mesclar dados dando prioridade ao token
		if (storedUser && tokenPayload) {
			const mergedUser: User = {
				...storedUser,
				// Sobrescrever com dados do token que são mais recentes
				id: tokenPayload.sub || storedUser.id, // Usa sub como ID
				email: tokenPayload.email || storedUser.email,
				role: tokenPayload.role || storedUser.role || "",
			};

			// Se os dados mesclados são diferentes, atualizar localStorage
			if (JSON.stringify(mergedUser) !== JSON.stringify(storedUser)) {
				this.setUser(mergedUser);
			}

			return mergedUser;
		}

		// Se chegou aqui, temos apenas dados do localStorage
		return storedUser;
	}

	/**
	 * Verifica se uma string tem o formato básico de um JWT
	 */
	isValidJwt(token: string): boolean {
		if (!token) return false;

		// Um JWT válido tem formato xxxxx.yyyyy.zzzzz (três partes separadas por ponto)
		const parts = token.split(".");
		if (parts.length !== 3) {
			console.error(
				"[authService] Token não tem 3 partes separadas por ponto:",
				parts.length
			);
			return false;
		}

		// Cada parte deve ser uma string base64 válida
		try {
			// Header
			const header = atob(this.base64UrlDecode(parts[0]));
			// Payload
			const payload = atob(this.base64UrlDecode(parts[1]));

			// Verificar se o header e payload são JSONs válidos
			JSON.parse(header);
			JSON.parse(payload);

			// Se chegou até aqui, o formato é válido
			return true;
		} catch (error) {
			console.error("[authService] Erro ao decodificar token:", error);
			return false;
		}
	}

	/**
	 * Converte Base64Url para Base64 padrão
	 */
	base64UrlDecode(input: string): string {
		// Substituir caracteres Base64Url para Base64 padrão
		let output = input.replace(/-/g, "+").replace(/_/g, "/");

		// Adicionar padding se necessário
		switch (output.length % 4) {
			case 0:
				break; // Não precisa de padding
			case 2:
				output += "==";
				break;
			case 3:
				output += "=";
				break;
			default:
				throw new Error("String base64url inválida");
		}

		return output;
	}
}

export default new AuthService();
