import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";

export function NotFoundPage() {
	const navigate = useNavigate();

	const handleGoHome = () => {
		navigate("/");
	};

	return (
		<div className="flex flex-col items-center justify-center h-screen bg-[--n-background]">
			<div className="text-center max-w-md p-8 bg-white rounded-lg shadow-md">
				<h1 className="text-6xl font-bold text-[--n-active] mb-4">404</h1>
				<h2 className="text-2xl font-semibold mb-4">Página não encontrada</h2>
				<p className="text-[--texto] mb-8">
					O recurso que você está tentando acessar não existe ou foi removido.
				</p>
				<Button
					onClick={handleGoHome}
					className="bg-[--n-active] hover:bg-[--n-active]/90 text-white font-medium px-6 py-2 h-auto rounded-md"
				>
					Voltar para a página inicial
				</Button>
			</div>
		</div>
	);
}

export default NotFoundPage;
