import React, { Component, ErrorInfo, ReactNode } from "react";
import ResourceNotFoundPage from "../pages/ResourceNotFound";
import NotFoundPage from "../pages/NotFound";

interface ErrorBoundaryProps {
	children: ReactNode;
}

interface ErrorBoundaryState {
	hasError: boolean;
	error: Error | null;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
	constructor(props: ErrorBoundaryProps) {
		super(props);
		this.state = {
			hasError: false,
			error: null,
		};
	}

	static getDerivedStateFromError(error: Error): ErrorBoundaryState {
		return {
			hasError: true,
			error,
		};
	}

	componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
		console.error("Error caught by ErrorBoundary:", error, errorInfo);
	}

	render() {
		if (this.state.hasError) {
			const errorMessage = this.state.error?.message || "";

			// Verificar se é um erro de "Cliente não encontrado"
			if (
				errorMessage.includes("Cliente não encontrado") ||
				errorMessage.includes("Cliente com ID")
			) {
				return <ResourceNotFoundPage resourceType="Cliente" />;
			}

			// Verificar se é um erro de "Fatura não encontrada"
			if (
				errorMessage.includes("Fatura não encontrada") ||
				errorMessage.includes("Fatura com ID")
			) {
				return <ResourceNotFoundPage resourceType="Fatura" />;
			}

			// Para outros erros 404
			if (
				errorMessage.includes("não encontrado") ||
				errorMessage.includes("404")
			) {
				return <NotFoundPage />;
			}

			// Erro genérico para outros casos
			return (
				<div className="flex flex-col items-center justify-center h-screen bg-[--n-background]">
					<div className="text-center max-w-md p-8 bg-white rounded-lg shadow-md">
						<h2 className="text-2xl font-semibold text-red-600 mb-4">
							Ocorreu um erro
						</h2>
						<p className="text-[--texto] mb-6">
							Desculpe, ocorreu um erro inesperado. Por favor, tente novamente
							mais tarde.
						</p>
						<button
							onClick={() => (window.location.href = "/")}
							className="bg-[--n-active] hover:bg-[--n-active]/90 text-white font-medium px-6 py-2 rounded-md"
						>
							Voltar para a página inicial
						</button>
					</div>
				</div>
			);
		}

		return this.props.children;
	}
}

export default ErrorBoundary;
