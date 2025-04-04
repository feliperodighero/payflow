import { useOrganization } from "@/hooks/useOrganization";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function OrganizationInfo() {
	const { organization, isLoading, error } = useOrganization();

	if (isLoading) {
		return (
			<div className="space-y-6">
				<Card>
					<CardHeader>
						<Skeleton className="h-6 w-64" />
						<Skeleton className="h-4 w-96 mt-2" />
					</CardHeader>
					<CardContent className="space-y-8">
						<div className="grid gap-2">
							<Skeleton className="h-4 w-40" />
							<Skeleton className="h-10 w-full" />
						</div>
						<div className="grid gap-2">
							<Skeleton className="h-4 w-40" />
							<Skeleton className="h-10 w-full" />
						</div>
					</CardContent>
				</Card>
			</div>
		);
	}

	if (error) {
		return (
			<div className="rounded-md bg-red-50 p-4 my-4">
				<div className="flex">
					<div className="text-red-800">
						<p className="text-sm font-medium">Erro ao carregar organização</p>
						<p className="mt-1 text-sm">{error.message}</p>
					</div>
				</div>
			</div>
		);
	}

	if (!organization) {
		return null;
	}

	return (
		<div className="space-y-6">
			<div>
				<h2 className="text-2xl font-bold tracking-tight">
					Configurações gerais de {organization.name}
				</h2>
				<p className="text-muted-foreground mt-2">
					As organizações são grupos de vários usuários que compartilham o mesmo
					plano profissional. Os membros da organização compartilham acesso aos
					recursos.
				</p>
			</div>

			<div className="grid gap-6">
				<div className="grid gap-4">
					<div className="bg-slate-100 p-4 rounded-md">
						<h3 className="text-sm font-medium text-slate-700">
							Nome da organização
						</h3>
						<p className="text-base font-medium">{organization.name}</p>
					</div>
				</div>

				<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
					<div className="bg-slate-100 p-4 rounded-md">
						<h3 className="text-sm font-medium text-slate-700">País</h3>
						<div className="flex items-center">
							{organization.country === "Brasil" && (
								<span className="mr-2">🇧🇷</span>
							)}
							<p className="text-base font-medium">{organization.country}</p>
						</div>
					</div>

					<div className="bg-slate-100 p-4 rounded-md">
						<h3 className="text-sm font-medium text-slate-700">
							{organization.taxIdType === "cnpj" ? "CNPJ" : "Tax ID"}
						</h3>
						<p className="text-base font-medium">{organization.taxId}</p>
					</div>
				</div>

				<div className="grid grid-cols-1 md:grid-cols-2 gap-4"></div>
			</div>
		</div>
	);
}
