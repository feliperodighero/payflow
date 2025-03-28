import React, { useEffect } from "react";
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
 */
export function AuthGuard({ children, redirectTo = "/login" }: AuthGuardProps) {
	const { isAuthenticated, loading, user, tokenInfo, debugAuthState } =
		useAuth();
	const location = useLocation();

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
	if (loading) {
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

	// Se estiver autenticado, renderiza o conteúdo protegido
	console.log(
		"[AuthGuard] Usuário autenticado, renderizando conteúdo protegido"
	);
	return <>{children}</>;
}

export default AuthGuard;
