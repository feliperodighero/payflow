import React, { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import authService from "../services/authService";

interface AuthGuardProps {
	children: React.ReactNode;
	redirectTo?: string;
}

/**
 * Componente que protege rotas que exigem autenticação.
 * Redireciona para a página de login se o usuário não estiver autenticado.
 * Redireciona para a página de escolha de organização se o usuário não tiver uma organização.
 */
export function AuthGuard({ children, redirectTo = "/login" }: AuthGuardProps) {
	const { isAuthenticated, loading, user, tokenInfo, debugAuthState } =
		useAuth();
	const location = useLocation();
	const [checkingOrganization, setCheckingOrganization] = useState(false);
	const [hasOrganization, setHasOrganization] = useState(true);

	useEffect(() => {
		async function checkOrganization() {
			if (isAuthenticated && !loading) {
				setCheckingOrganization(true);
				// Verificar se o usuário tem uma organização válida
				const token = authService.getToken();
				if (token) {
					const decodedToken = authService.decodeToken();
					if (
						!decodedToken?.organizationId ||
						decodedToken.organizationId === "null" ||
						decodedToken.organizationId === "undefined"
					) {
						console.log("[AuthGuard] Usuário sem organização válida");
						// Tenta verificar se há uma resposta que indica necessidade de organização
						const hasOrgAccess = await authService.checkOrganizationAccess({
							needsOrganization: true,
						});
						setHasOrganization(hasOrgAccess);
					} else {
						console.log(
							"[AuthGuard] Usuário com organizationId válido:",
							decodedToken.organizationId
						);
						setHasOrganization(true);
					}
				}
				setCheckingOrganization(false);
			}
		}

		checkOrganization();
	}, [isAuthenticated, loading]);

	useEffect(() => {
		console.log("[AuthGuard] Rota acessada:", location.pathname);
		console.log("[AuthGuard] Estado de autenticação:", isAuthenticated);
		console.log("[AuthGuard] Estado de carregamento:", loading);
		console.log("[AuthGuard] Usuário atual:", user);
		console.log("[AuthGuard] Token decodificado:", tokenInfo);

		// Imprimir estado completo para debug
		debugAuthState();

		// Depurar token pelo serviço de autenticação
		const token = authService.getToken();
		if (token) {
			console.log(
				"[AuthGuard] Token presente, formato válido?",
				authService.isValidJwt(token)
			);
			authService.debugToken();
		} else {
			console.log(
				"[AuthGuard] Token não encontrado mas isAuthenticated =",
				isAuthenticated
			);
			if (isAuthenticated) {
				console.warn(
					"[AuthGuard] Estado inconsistente: isAuthenticated é true mas token não existe"
				);
			}
		}
	}, [
		isAuthenticated,
		loading,
		location.pathname,
		user,
		tokenInfo,
		debugAuthState,
	]);

	// Se ainda está carregando, exibe um indicador de carregamento
	if (loading || checkingOrganization) {
		console.log("[AuthGuard] Exibindo tela de carregamento");
		return (
			<div className="flex justify-center items-center h-screen">
				<div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
			</div>
		);
	}

	// Verificação adicional para a condição de inconsistência: sem token mas isAuthenticated é true
	const token = authService.getToken();
	if (isAuthenticated && !token) {
		console.warn(
			"[AuthGuard] Estado inconsistente detectado, forçando logout e redirecionando"
		);
		// Este caso não deveria acontecer, mas se acontecer, limpar tudo
		authService.clearAuth();
		return <Navigate to={redirectTo} state={{ from: location }} replace />;
	}

	// Se não estiver autenticado, redireciona para o login
	if (!isAuthenticated) {
		console.log(
			"[AuthGuard] Usuário não autenticado, redirecionando para:",
			redirectTo
		);
		// Salva a localização atual para redirecionamento após o login
		return <Navigate to={redirectTo} state={{ from: location }} replace />;
	}

	// Se estiver autenticado mas não tem organização, redireciona para a página de escolha
	if (isAuthenticated && !hasOrganization) {
		if (
			location.pathname !== "/organization/choose" &&
			location.pathname !== "/organization/create" &&
			location.pathname !== "/organization/join"
		) {
			console.log(
				"[AuthGuard] Usuário autenticado, mas sem organização. Redirecionando para página de escolha."
			);
			return (
				<Navigate
					to="/organization/choose"
					state={{ from: location }}
					replace
				/>
			);
		}
	}

	// Se estiver autenticado e tem organização, renderiza o conteúdo protegido
	console.log(
		"[AuthGuard] Usuário autenticado com organização válida, renderizando conteúdo protegido"
	);
	return <>{children}</>;
}

export default AuthGuard;
