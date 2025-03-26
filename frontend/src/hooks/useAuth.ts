import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import authService from "../services/authService";

/**
 * Hook personalizado para acessar o contexto de autenticação
 *
 * Uso:
 * ```
 * const { user, isAuthenticated, login, logout, tokenInfo } = useAuth();
 * ```
 */
export function useAuth() {
	const context = useContext(AuthContext);

	if (!context) {
		throw new Error("useAuth deve ser usado dentro de um AuthProvider");
	}

	// Decodificar token para acesso às informações
	const tokenInfo = authService.decodeToken();
	console.log("[useAuth] Token decodificado:", tokenInfo);

	const hasEmail =
		context.user && context.user.email && context.user.email.length > 0;

	const enhancedContext = {
		...context,
		hasCompleteUserData: hasEmail,
		tokenInfo,
		email: tokenInfo?.email,
	};

	return enhancedContext;
}

export default useAuth;
