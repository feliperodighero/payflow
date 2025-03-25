import React from "react";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "../../components/ui/card";

export function SettingsPage() {
	return (
		<div className="flex-1 space-y-4 p-8 pt-6">
			<div className="flex items-center justify-between">
				<h2 className="text-3xl font-bold tracking-tight">Configurações</h2>
			</div>

			<div className="grid gap-4 md:grid-cols-2">
				<Card>
					<CardHeader>
						<CardTitle>Configurações Gerais</CardTitle>
						<CardDescription>Preferências do sistema</CardDescription>
					</CardHeader>
					<CardContent>
						<p>Hello World! Esta é a página de configurações.</p>
						<p>Aqui serão exibidas as configurações do sistema.</p>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Perfil</CardTitle>
						<CardDescription>Suas informações pessoais</CardDescription>
					</CardHeader>
					<CardContent>
						<p>Configurações de perfil serão implementadas aqui.</p>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}

export default SettingsPage;
