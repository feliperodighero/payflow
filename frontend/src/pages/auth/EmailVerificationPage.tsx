import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import authService from "@/services/authService";

export function EmailVerificationPage() {
	const [searchParams] = useSearchParams();
	const navigate = useNavigate();

	useEffect(() => {
		const email = searchParams.get("email");
		const token = searchParams.get("token");

		if (!email || !token) {
			navigate("/login", {
				state: { error: "Link de verificação inválido" },
			});
			return;
		}

		const verifyEmail = async () => {
			try {
				const response = await authService.validateEmail(email, token);
				navigate("/login", {
					state: {
						success:
							response.message ||
							"Email verificado com sucesso! Agora você pode fazer login.",
					},
				});
			} catch (error: unknown) {
				console.error("Erro na verificação de email:", error);
				const errorMessage =
					(
						error as {
							response?: { data?: { message?: string } };
							message?: string;
						}
					).response?.data?.message ||
					(error as Error).message ||
					"Não foi possível verificar seu email. O link pode ter expirado.";

				if (errorMessage === "User already verified") {
					navigate("/login", {
						state: {
							success: "Seu email já foi verificado! Você pode fazer login. =D",
						},
					});
				} else {
					navigate("/login", {
						state: {
							error: errorMessage,
						},
					});
				}
			}
		};

		verifyEmail();
	}, [searchParams, navigate]);

	return null;
}

export default EmailVerificationPage;
