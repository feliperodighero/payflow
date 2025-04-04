import { useContext, useEffect, useCallback, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import authService from "../services/authService";

/**
 * Hook personalizado para acessar o contexto de autenticação
 *
 * Uso:
 * ```
 * const { user, isAuthenticated, login, logout, tokenInfo, checkOrgAccess, hasValidOrganization } = useAuth();
 * ```
 */
export function useAuth() {
	const context = useContext(AuthContext);
	const [hasValidOrg, setHasValidOrg] = useState<boolean | null>(null);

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
				// Verificar se tem organização válida
				const decodedToken = authService.decodeToken();
				if (decodedToken) {
					const orgId = decodedToken.organizationId;
					const hasValidOrgId =
						typeof orgId === "string" &&
						orgId !== "null" &&
						orgId !== "undefined" &&
						orgId !== "";

					setHasValidOrg(!!hasValidOrgId);
				} else {
					setHasValidOrg(false);
				}
			} else {
				console.log(
					"[useAuth] Token não encontrado, mas isAuthenticated é true"
				);
				setHasValidOrg(false);
			}
		} else {
			setHasValidOrg(false);
		}
	}, [context.isAuthenticated]);

	// Função para verificar o acesso à organização
	const checkOrgAccess = useCallback(
		async (shouldRedirect: boolean = true): Promise<boolean> => {
			console.log("[useAuth] Verificando acesso à organização");
			// Se não estiver autenticado, não há acesso
			if (!context.isAuthenticated) {
				console.log(
					"[useAuth] Usuário não autenticado, sem acesso à organização"
				);
				return false;
			}

			// Delega a verificação para o authService
			try {
				const hasAccess = await authService.checkOrganizationAccess(
					{ needsOrganization: true },
					shouldRedirect
				);
				setHasValidOrg(hasAccess);
				return hasAccess;
			} catch (error) {
				console.error(
					"[useAuth] Erro ao verificar acesso à organização:",
					error
				);
				setHasValidOrg(false);
				return false;
			}
		},
		[context.isAuthenticated]
	);

	// Função para verificar se o usuário tem uma organização válida
	const hasValidOrganization = useCallback((): boolean => {
		// Se já temos o estado cached, retorna-o
		if (hasValidOrg !== null) {
			return hasValidOrg;
		}

		// Se não temos o estado cached, verifica pelo token
		const decodedToken = authService.decodeToken();
		if (!decodedToken) return false;

		const orgId = decodedToken.organizationId;
		const isValid =
			typeof orgId === "string" &&
			orgId !== "null" &&
			orgId !== "undefined" &&
			orgId !== "";

		// Atualiza o estado para cache
		setHasValidOrg(!!isValid);
		return !!isValid;
	}, [hasValidOrg]);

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
		console.log("hasValidOrganization:", hasValidOrganization());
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
		hasValidOrganization,
	};

	return enhancedContext;
}

export default useAuth;
