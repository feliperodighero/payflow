import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../../components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "../../components/ui/card";
import { ArrowLeft } from "lucide-react";

export function InvoiceReportsPage() {
	const navigate = useNavigate();

	return (
		<div className="flex-1 space-y-4 p-8 pt-6">
			<div className="flex items-center space-x-2">
				<Button
					variant="outline"
					size="icon"
					onClick={() => navigate("/invoices")}
				>
					<ArrowLeft className="h-4 w-4" />
				</Button>
				<h2 className="text-3xl font-bold tracking-tight">
					Relatórios de Faturas
				</h2>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Relatórios</CardTitle>
					<CardDescription>Relatórios financeiros de faturas</CardDescription>
				</CardHeader>
				<CardContent>
					<p>Hello World! Esta é a página de relatórios de faturas.</p>
					<p>
						Aqui serão exibidos relatórios e gráficos sobre as faturas do
						sistema.
					</p>
				</CardContent>
			</Card>
		</div>
	);
}

export default InvoiceReportsPage;
