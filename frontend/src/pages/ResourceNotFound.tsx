import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Search } from "lucide-react";

interface ResourceNotFoundProps {
	resourceType?: string;
	message?: string;
}

export function ResourceNotFoundPage({
	resourceType = "Recurso",
	message = "O item que você está tentando acessar não existe ou foi removido.",
}: ResourceNotFoundProps) {
	const navigate = useNavigate();

	const handleGoBack = () => {
		navigate(-1); // Volta para a página anterior
	};

	const handleGoHome = () => {
		navigate("/");
	};

	return (
		<div className="flex flex-col items-center justify-center h-screen bg-[--n-background]">
			<div className="text-center max-w-md p-8 bg-white rounded-lg shadow-md">
				<div className="mx-auto w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4">
					<Search className="h-8 w-8 text-red-500" />
				</div>
				<h2 className="text-2xl font-semibold mb-2">
					{resourceType} não encontrado
				</h2>
				<p className="text-[--texto] mb-8">{message}</p>
				<div className="flex space-x-4 justify-center">
					<Button
						onClick={handleGoBack}
						variant="outline"
						className="px-4 py-2 h-auto"
					>
						Voltar
					</Button>
					<Button
						onClick={handleGoHome}
						className="bg-[--n-active] hover:bg-[--n-active]/90 text-white font-medium px-4 py-2 h-auto rounded-md"
					>
						Ir para página inicial
					</Button>
				</div>
			</div>
		</div>
	);
}

export default ResourceNotFoundPage;
