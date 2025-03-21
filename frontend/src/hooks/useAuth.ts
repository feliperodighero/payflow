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

	return context;
}

export default useAuth;
