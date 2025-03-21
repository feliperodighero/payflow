import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth";

interface AuthGuardProps {
	children: React.ReactNode;
	redirectTo?: string;
}

/**
 * Componente que protege rotas que exigem autenticação.
 * Redireciona para a página de login se o usuário não estiver autenticado.
 */
export function AuthGuard({ children, redirectTo = "/login" }: AuthGuardProps) {
	const { isAuthenticated, loading } = useAuth();
	const location = useLocation();

	// Se ainda está carregando, exibe um indicador de carregamento
	if (loading) {
		return (
			<div className="flex justify-center items-center h-screen">
				<div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
			</div>
		);
	}

	// Se não estiver autenticado, redireciona para o login
	if (!isAuthenticated) {
		// Salva a localização atual para redirecionamento após o login
		return <Navigate to={redirectTo} state={{ from: location }} replace />;
	}

	// Se estiver autenticado, renderiza o conteúdo protegido
	return <>{children}</>;
}

export default AuthGuard;
