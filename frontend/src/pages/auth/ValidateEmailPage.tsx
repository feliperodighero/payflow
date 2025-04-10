import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { AcceptInvitationForm } from "@/components/auth/AcceptInvitationForm";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const AcceptInvitationPage: React.FC = () => {
	const [searchParams] = useSearchParams();
	const navigate = useNavigate();

	const email = searchParams.get("email");
	const token = searchParams.get("token");

	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		// Validação dos parâmetros da URL
		if (!email || !token) {
			setError(
				"Link de convite inválido. Verifique se você usou o link correto do email."
			);
		}
	}, [email, token]);

	if (error) {
		return (
			<div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10">
				<div className="bg-card p-6 rounded-lg shadow-sm">
					<div className="flex w-full max-w-md flex-col gap-6">
						<a
							href="/"
							className="flex items-center gap-2 self-center font-medium"
						>
							<img src="/logo-payflow.svg" alt="PayFlow Logo" className="h-8" />
						</a>
						<Alert variant="destructive" className="mb-4">
							<AlertCircle className="h-4 w-4" />
							<AlertTitle>Erro no convite</AlertTitle>
							<AlertDescription>{error}</AlertDescription>
						</Alert>

						<div className="flex justify-center mt-4">
							<button
								onClick={() => navigate("/login")}
								className="normal-text text-primary hover:underline"
							>
								Voltar para o login
							</button>
						</div>
					</div>
				</div>
			</div>
		);
	}

	return (
		<div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10">
			<div className="flex w-full max-w-md flex-col gap-6">
				<div className="bg-card flex flex-col gap-6 p-6 rounded-lg shadow-sm">
					<a
						href="/"
						className="flex items-center gap-2 self-center font-medium"
					>
						<img src="/logo-payflow.svg" alt="PayFlow Logo" className="h-12" />
					</a>
					{email && token && (
						<AcceptInvitationForm email={email} token={token} />
					)}
				</div>
			</div>
		</div>
	);
};

export default AcceptInvitationPage;
