import React, { createContext, useEffect, useState, ReactNode } from "react";
import authService, {
	User,
	AuthCredentials,
	SignupData,
	ApiResponse,
	AuthResponse,
} from "../services/authService";

// Define a interface do contexto de autenticação
interface AuthContextData {
	// Estado
	user: User | null;
	loading: boolean;
	isAuthenticated: boolean;

	// Ações de autenticação
	login: (credentials: AuthCredentials) => Promise<AuthResponse>;
	signup: (data: SignupData) => Promise<ApiResponse>;
	logout: () => Promise<void>;

	// Ações OAuth
	loginWithGoogle: () => void;
	loginWithApple: () => void;
	handleOAuthCallback: () => Promise<{
		success: boolean;
		token?: string;
		error?: string;
	}>;

	// Ações de recuperação de senha
	forgotPassword: (email: string) => Promise<ApiResponse>;
	resetPassword: (token: string, newPassword: string) => Promise<ApiResponse>;
}

// Cria o contexto com um valor padrão
export const AuthContext = createContext<AuthContextData>(
	{} as AuthContextData
);

// Props para o provedor do contexto
interface AuthProviderProps {
	children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
	// Estados
	const [user, setUser] = useState<User | null>(null);
	const [loading, setLoading] = useState(true);

	// Efeito executado ao montar o componente
	useEffect(() => {
		// Função para verificar a autenticação do usuário
		const loadUserFromStorage = async () => {
			setLoading(true);
			console.log("[Auth] Carregando dados do usuário...");

			try {
				// Depuração do token para identificar problemas
				authService.debugToken();

				// Verifica se há um token válido e já atualiza os dados do usuário no localStorage
				const isValid = await authService.checkSession();
				console.log("[Auth] Token válido:", isValid);

				if (isValid) {
					// Como checkSession já atualiza o localStorage, apenas obtém os dados atualizados
					const storedUser = authService.getUser();
					if (storedUser) {
						// Verifica se o email está vazio (caso do Supabase retornando apenas ID)
						if (!storedUser.email) {
							console.log("[Auth] Usuário sem email, usando dados temporários");
						}

						setUser(storedUser);
						console.log("[Auth] Usuário autenticado:", storedUser);
					} else {
						console.log("[Auth] Token válido mas nenhum usuário encontrado");
					}
				} else {
					console.log("[Auth] Nenhum token válido encontrado");
				}
			} catch (error) {
				console.error("[Auth] Erro ao carregar dados do usuário:", error);
				// Em caso de erro, garante que o usuário seja nulo
				setUser(null);
			} finally {
				setLoading(false);
			}
		};

		loadUserFromStorage();
	}, []);

	// Função de login
	const login = async (credentials: AuthCredentials): Promise<AuthResponse> => {
		setLoading(true);
		console.log("[Auth] Iniciando processo de login");

		try {
			const response = await authService.login(credentials);
			console.log(
				"[Auth] Resposta do login:",
				JSON.stringify(response, null, 2)
			);

			// Se o login retornar dados do usuário, atualiza o estado
			if (response.user) {
				setUser(response.user);
				console.log("[Auth] Usuário autenticado via resposta:", response.user);
			} else {
				// Se não retornar, tenta buscar do localStorage
				const storedUser = authService.getUser();
				if (storedUser) {
					setUser(storedUser);
					console.log("[Auth] Usuário recuperado do localStorage:", storedUser);

					// Verifica se temos dados completos
					if (!storedUser.email) {
						console.log("[Auth] Alerta: Usuário sem email no localStorage");
					}
				} else {
					console.log(
						"[Auth] Alerta: Não foi possível obter dados do usuário após login"
					);

					// Tenta criar um usuário a partir do token
					const tokenInfo = authService.decodeToken();
					if (tokenInfo && tokenInfo.sub && tokenInfo.email) {
						const userFromToken = {
							id: tokenInfo.sub,
							email: tokenInfo.email,
							role: tokenInfo.role || "",
							first_name: tokenInfo.first_name || "",
							last_name: tokenInfo.last_name || "",
						};
						console.log(
							"[Auth] Criando usuário a partir do token:",
							userFromToken
						);
						setUser(userFromToken);
						authService.setUser(userFromToken);
					}
				}
			}

			// Verifica se o token foi realmente salvo
			const token = authService.getToken();
			if (!token) {
				console.error("[Auth] Token não foi salvo após login bem-sucedido!");
				// Se não temos token, não podemos considerar o usuário como autenticado
				setUser(null);
				throw new Error("Token não foi salvo após login bem-sucedido");
			} else {
				console.log("[Auth] Token salvo com sucesso após login");

				// Verificar se o token pode ser decodificado
				const tokenInfo = authService.decodeToken();
				if (!tokenInfo) {
					console.error("[Auth] Token não pôde ser decodificado após login!");
					// Se não conseguimos decodificar o token, algo está errado
					setUser(null);
					authService.clearAuth();
					throw new Error("Token não pôde ser decodificado após login");
				} else {
					console.log("[Auth] Token decodificado com sucesso:", tokenInfo);
				}
			}

			return response;
		} catch (error) {
			console.error("[Auth] Erro durante o login:", error);
			// Em caso de erro, limpa o estado do usuário
			setUser(null);
			throw error;
		} finally {
			setLoading(false);
			console.log(
				"[Auth] Processo de login finalizado, isAuthenticated:",
				!!user
			);
		}
	};

	// Função de cadastro
	const signup = async (data: SignupData): Promise<ApiResponse> => {
		setLoading(true);

		try {
			return await authService.signup(data);
		} finally {
			setLoading(false);
		}
	};

	// Função de logout
	const logout = async (): Promise<void> => {
		setLoading(true);
		console.log("[Auth] Iniciando processo de logout");

		try {
			await authService.logout();
			// Limpa o estado do usuário após logout
			setUser(null);
			console.log("[Auth] Logout realizado com sucesso");
		} catch (error) {
			console.error("[Auth] Erro durante logout:", error);
		} finally {
			setLoading(false);
			console.log("[Auth] Processo de logout finalizado");
		}
	};

	// Funções OAuth
	const loginWithGoogle = (): void => {
		authService.initiateGoogleOAuth();
	};

	const loginWithApple = (): void => {
		authService.initiateAppleOAuth();
	};

	const handleOAuthCallback = async (): Promise<{
		success: boolean;
		token?: string;
		error?: string;
	}> => {
		setLoading(true);
		console.log("[Auth] Processando callback OAuth");

		try {
			const result = await authService.handleOAuthCallback();

			if (result.success) {
				// Atualiza o estado do usuário após OAuth bem-sucedido
				const storedUser = authService.getUser();
				if (storedUser) {
					setUser(storedUser);
					console.log("[Auth] Usuário autenticado via OAuth:", storedUser);
				}
			}

			return result;
		} catch (error) {
			console.error("[Auth] Erro ao processar callback OAuth:", error);
			return { success: false, error: "Erro ao processar autenticação OAuth" };
		} finally {
			setLoading(false);
		}
	};

	// Função de esqueci minha senha
	const forgotPassword = async (email: string): Promise<ApiResponse> => {
		return authService.forgotPassword(email);
	};

	// Função de redefinição de senha
	const resetPassword = async (
		token: string,
		newPassword: string
	): Promise<ApiResponse> => {
		return authService.resetPassword(token, newPassword);
	};

	// Valor do contexto a ser fornecido
	const contextValue: AuthContextData = {
		user,
		loading,
		isAuthenticated: !!user,
		login,
		signup,
		logout,
		loginWithGoogle,
		loginWithApple,
		handleOAuthCallback,
		forgotPassword,
		resetPassword,
	};

	return (
		<AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
	);
};
