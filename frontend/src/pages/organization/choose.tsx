import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { useNavigate } from "react-router-dom";

export function OrganizationChoosePage() {
	const navigate = useNavigate();

	return (
		<div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10">
			<div className="flex w-full max-w-lg flex-col gap-8">
				<div className="text-center">
					<h1 className="text-2xl font-bold">Organização</h1>
					<p className="text-muted-foreground mt-2">
						Escolha como deseja continuar
					</p>
				</div>

				<div className="grid gap-4 md:grid-cols-2">
					<Card className="flex flex-col justify-between">
						<CardHeader>
							<CardTitle>Criar organização</CardTitle>
							<CardDescription>
								Crie uma nova organização para gerenciar seus pagamentos
							</CardDescription>
						</CardHeader>
						<CardContent>
							<p className="text-sm text-muted-foreground">
								Ideal para novos usuários que desejam começar a usar o sistema.
							</p>
						</CardContent>
						<CardFooter>
							<Button
								className="w-full"
								onClick={() => navigate("/organization/create")}
							>
								Criar nova
							</Button>
						</CardFooter>
					</Card>

					<Card className="flex flex-col justify-between">
						<CardHeader>
							<CardTitle>Entrar em organização</CardTitle>
							<CardDescription>
								Entre em uma organização existente através de um convite
							</CardDescription>
						</CardHeader>
						<CardContent>
							<p className="text-sm text-muted-foreground">
								Perfeito para quem recebeu um convite de uma organização
								existente.
							</p>
						</CardContent>
						<CardFooter>
							<Button
								className="w-full"
								variant="outline"
								onClick={() => navigate("/organization/join")}
							>
								Entrar com convite
							</Button>
						</CardFooter>
					</Card>
				</div>
			</div>
		</div>
	);
}

export default OrganizationChoosePage;
