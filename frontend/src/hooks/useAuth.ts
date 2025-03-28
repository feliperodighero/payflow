import { useContext, useEffect, useCallback } from "react";
import { AuthContext } from "../context/AuthContext";
import authService from "../services/authService";

/**
 * Hook personalizado para acessar o contexto de autenticação
 *
 * Uso:
 * ```
 * const { user, isAuthenticated, login, logout, tokenInfo, checkOrgAccess } = useAuth();
 * ```
 */
export function useAuth() {
	const context = useContext(AuthContext);

	if (!context) {
		throw new Error("useAuth deve ser usado dentro de um AuthProvider");
	}

	// Efeito para verificar o token quando o hook é usado
	useEffect(() => {
		if (context.isAuthenticated) {
			console.log("[useAuth] Usuário está autenticado, verificando token");
			const token = authService.getToken();
			if (token) {
				console.log("[useAuth] Token encontrado");
				authService.debugToken();
			} else {
				console.log(
					"[useAuth] Token não encontrado, mas isAuthenticated é true"
				);
			}
		}
	}, [context.isAuthenticated]);

	// Função para verificar o acesso à organização
	const checkOrgAccess = useCallback(async (): Promise<boolean> => {
		console.log("[useAuth] Verificando acesso à organização");
		// Se não estiver autenticado, não há acesso
		if (!context.isAuthenticated) {
			console.log(
				"[useAuth] Usuário não autenticado, sem acesso à organização"
			);
			return false;
		}

		// Delega a verificação para o authService
		return authService.checkOrganizationAccess();
	}, [context.isAuthenticated]);

	// Decodificar token para acesso às informações
	const tokenInfo = authService.decodeToken();

	const hasEmail =
		context.user && context.user.email && context.user.email.length > 0;

	// Função para debug
	const debugAuthState = () => {
		console.log("===== DEBUG ESTADO DE AUTENTICAÇÃO =====");
		console.log("isAuthenticated:", context.isAuthenticated);
		console.log("loading:", context.loading);
		console.log("user:", context.user);
		console.log("token presente:", !!authService.getToken());
		console.log("token info:", tokenInfo);
		console.log("organizationId:", tokenInfo?.organizationId);
		console.log("=======================================");
	};

	const enhancedContext = {
		...context,
		hasCompleteUserData: hasEmail,
		tokenInfo,
		userId: tokenInfo?.sub,
		organizationId: tokenInfo?.organizationId,
		userRole: tokenInfo?.role || context.user?.role,
		debugAuthState,
		checkOrgAccess,
	};

	return enhancedContext;
}

export default useAuth;
