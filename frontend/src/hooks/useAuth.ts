import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

/**
 * Hook personalizado para acessar o contexto de autenticação
 *
 * Uso:
 * ```
 * const { user, isAuthenticated, login, logout } = useAuth();
 * ```
 */
export function useAuth() {
	const context = useContext(AuthContext);

	if (!context) {
		throw new Error("useAuth deve ser usado dentro de um AuthProvider");
	}

	// Log para depurar o acesso ao contexto de autenticação
	const hasEmail =
		context.user && context.user.email && context.user.email.length > 0;

	console.log("[useAuth] Estado atual:", {
		isAuthenticated: context.isAuthenticated,
		hasUser: !!context.user,
		hasCompleteData: hasEmail, // Verificação adicional
		email: context.user?.email || "não disponível",
	});

	// Podemos adicionar uma propriedade calculada ao contexto
	const enhancedContext = {
		...context,
		// Propriedade adicional para verificar se temos dados completos
		hasCompleteUserData: hasEmail,
	};

	return enhancedContext;
}

export default useAuth;
