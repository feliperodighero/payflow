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

		try {
			const response = await authService.login(credentials);
			console.log(
				"[Auth] Resposta do login:",
				JSON.stringify(response, null, 2)
			);

			// Se o login retornar dados do usuário, atualiza o estado
			if (response.user) {
				setUser(response.user);
				console.log("[Auth] Usuário autenticado:", response.user);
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
				}
			}

			return response;
		} finally {
			setLoading(false);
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

		try {
			await authService.logout();
			// Limpa o estado do usuário após logout
			setUser(null);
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
		forgotPassword,
		resetPassword,
	};

	return (
		<AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
	);
};
