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
		const { access_token, refresh_token, user } = response.data;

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

				// Caso 1: Se o user for uma string (apenas ID), tentamos usar dados salvos anteriormente
				if (typeof user === "string") {
					console.log("[authService] Recebemos apenas ID do usuário:", user);

					// Verifica se já temos um usuário armazenado com o mesmo ID
					const storedUser = this.getUser();
					if (storedUser && storedUser.id === user) {
						console.log(
							"[authService] Usando dados armazenados para usuário:",
							storedUser
						);
						return true; // Mantém os dados já salvos
					} else {
						// Cria um objeto de usuário mínimo com apenas ID
						// O restante da aplicação pode verificar se precisa de mais dados
						const minimumUser: User = {
							id: user,
							email: "", // Email em branco pois não temos a informação
						};
						console.log("[authService] Salvando usuário mínimo:", minimumUser);
						this.setUser(minimumUser);
					}
				}
				// Caso 2: Se recebemos um objeto de usuário completo
				else {
					// Normaliza os dados do usuário antes de salvar
					const normalizedUser = this.normalizeUser(user);
					console.log(
						"[authService] Usuário normalizado:",
						JSON.stringify(normalizedUser, null, 2)
					);
					this.setUser(normalizedUser);
				}
			} else {
				console.log(
					"[authService] Dados de usuário incompletos ou sessão inválida"
				);
			}

			return isAuthenticated;
		} catch (error: unknown) {
			console.error("[authService] Erro ao verificar sessão:", error);

			// Verificar tipo de erro
			if (error && typeof error === "object") {
				const axiosError = error as {
					response?: {
						status: number;
						data: unknown;
						headers: Record<string, string>;
					};
				};
				if (axiosError.response) {
					console.error("[authService] Resposta de erro:", {
						status: axiosError.response.status,
						data: axiosError.response.data,
						headers: axiosError.response.headers,
					});

					// Se recebemos 401 (não autorizado), o token é inválido
					if (axiosError.response.status === 401) {
						console.log("[authService] Token rejeitado pelo servidor (401)");
						this.clearAuth();
						return false;
					}
				}
			}

			// Não limpar os tokens em caso de erro 404 (pode ser devido ao endpoint não existir)
			if (
				error &&
				typeof error === "object" &&
				"response" in error &&
				error.response &&
				typeof error.response === "object" &&
				"status" in error.response &&
				error.response.status === 404
			) {
				console.log(
					"[authService] Endpoint não encontrado, mas mantendo autenticação"
				);
				return !!getToken(); // Retorna true se tiver token
			}

			// Se token inválido mas temos refresh token, o interceptor
			// já deve ter cuidado da renovação
			if (refreshToken) {
				console.log("[authService] Usando refresh token para renovar a sessão");
				return !!getToken();
			}

			this.clearAuth();
			return false;
		}
	}

	/**
	 * Verifica e tenta renovar o token especificamente para operações que exigem organizationId
	 * Este método é especialmente útil para rotas que exigem que o usuário esteja vinculado a uma organização
	 */
	async checkOrganizationAccess(): Promise<boolean> {
		console.log("[authService] Verificando acesso à organização");

		// Verificar se há token
		const token = this.getToken();
		if (!token) {
			console.log("[authService] Sem token, acesso à organização negado");
			return false;
		}

		// Decodificar token para verificar organizationId
		const decodedToken = this.decodeToken();
		if (decodedToken?.organizationId) {
			console.log(
				"[authService] Token já contém organizationId:",
				decodedToken.organizationId
			);
			return true;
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
						if (newToken?.organizationId) {
							console.log(
								"[authService] Novo token obtido com organizationId:",
								newToken.organizationId
							);
							return true;
						} else {
							console.log(
								"[authService] Novo token obtido mas ainda sem organizationId"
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
					if (updatedToken?.organizationId) {
						console.log(
							"[authService] Novo token após checkSession contém organizationId:",
							updatedToken.organizationId
						);
						return true;
					} else {
						console.log(
							"[authService] Token verificado, mas ainda sem organizationId"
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
			if (currentUser?.organization?.id) {
				console.log(
					"[authService] Usando organização dos dados locais do usuário:",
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
