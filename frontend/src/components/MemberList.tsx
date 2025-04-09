"use client";

import { useState } from "react";
import { columns } from "./members/columns";
import { DataTable } from "./members/data-table";
import { Button } from "./ui/button";
import { PlusCircle, AlertCircle } from "lucide-react";
import { useMembers, CreateMemberData } from "@/hooks/useMembers";
import { useAuth } from "@/hooks/useAuth";
import {
	Sheet,
	SheetContent,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "./ui/sheet";
import { AddMemberForm } from "./members/AddMemberForm";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { toast } from "sonner";
import api from "@/services/api";
import { User } from "@/types";

export function MemberList() {
	const { organizationId } = useAuth();
	const { members, isLoading, error, createMember, createError, refetch } =
		useMembers(organizationId || "");
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [isFetchingDirectly, setIsFetchingDirectly] = useState(false);
	const [directMembers, setDirectMembers] = useState<User[]>([]);

	// Função para buscar membros diretamente
	const fetchMembersDirectly = async () => {
		try {
			setIsFetchingDirectly(true);
			const token = localStorage.getItem("@payflow:token");

			if (!token) {
				toast.error("Você não está autenticado");
				return;
			}

			// Configura o token
			api.defaults.headers.common["Authorization"] = `Bearer ${token}`;

			const response = await api.get("/users");

			if (response.data.users && Array.isArray(response.data.users)) {
				setDirectMembers(response.data.users);
				toast.success(
					`Encontrados ${response.data.users.length} membros diretamente`
				);
			} else if (Array.isArray(response.data)) {
				setDirectMembers(response.data);
				toast.success(
					`Encontrados ${response.data.length} membros diretamente`
				);
			} else {
				toast.warning("Formato de resposta inesperado");
				setDirectMembers([]);
			}
		} catch (err) {
			console.error("Erro ao buscar membros diretamente:", err);
			toast.error(
				"Falha ao buscar membros: " +
					(err instanceof Error ? err.message : "Erro desconhecido")
			);
		} finally {
			setIsFetchingDirectly(false);
		}
	};

	const handleSubmit = async (data: CreateMemberData) => {
		try {
			await createMember.mutateAsync(data);
			toast.success("Convite enviado com sucesso!", {
				description: `Um email foi enviado para ${data.email} com as instruções para acesso.`,
			});
			setIsModalOpen(false);
			// Após adicionar um membro, tenta buscar a lista atualizada
			refetch();
		} catch (err) {
			// O erro já será exibido no formulário
			console.error("Erro ao criar membro:", err);
		}
	};

	if (!organizationId) {
		return (
			<Alert variant="destructive" className="mb-4">
				<AlertCircle className="h-4 w-4" />
				<AlertTitle>Nenhuma organização selecionada</AlertTitle>
				<AlertDescription>
					Você precisa selecionar ou criar uma organização antes de gerenciar
					membros.
					<div className="mt-4">
						<Button
							onClick={() => (window.location.href = "/organization/choose")}
							variant="outline"
							size="sm"
						>
							Selecionar Organização
						</Button>
					</div>
				</AlertDescription>
			</Alert>
		);
	}

	if (isLoading && directMembers.length === 0) {
		return (
			<div className="flex items-center justify-center p-8">
				<div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
			</div>
		);
	}

	if (error && directMembers.length === 0) {
		return (
			<Alert variant="destructive" className="mb-4">
				<AlertCircle className="h-4 w-4" />
				<AlertTitle>Erro ao carregar membros</AlertTitle>
				<AlertDescription>
					{error.message}
					{error.code && (
						<span className="block text-sm text-gray-500 mt-1">
							Código: {error.code}
						</span>
					)}
					<div className="mt-4">
						<Button
							onClick={fetchMembersDirectly}
							variant="outline"
							size="sm"
							disabled={isFetchingDirectly}
						>
							{isFetchingDirectly
								? "Carregando..."
								: "Tentar buscar diretamente"}
						</Button>
					</div>
				</AlertDescription>
			</Alert>
		);
	}

	// Decidir qual array de membros usar
	const displayMembers = directMembers.length > 0 ? directMembers : members;

	return (
		<div className="space-y-4">
			<div className="flex items-center justify-between">
				<div>
					<h2 className="text-2xl font-bold tracking-tight">Membros</h2>
					<p className="text-muted-foreground">
						Gerencie os membros da sua organização e suas permissões
					</p>
				</div>
				<Sheet open={isModalOpen} onOpenChange={setIsModalOpen}>
					<SheetTrigger asChild>
						<Button>
							<PlusCircle className="mr-2 h-4 w-4" />
							Adicionar Membro
						</Button>
					</SheetTrigger>
					<SheetContent className="animate-slideIn">
						<SheetHeader>
							<SheetTitle>Adicionar Novo Membro</SheetTitle>
						</SheetHeader>
						{createError && (
							<Alert variant="destructive" className="mb-4">
								<AlertCircle className="h-4 w-4" />
								<AlertTitle>Erro ao adicionar membro</AlertTitle>
								<AlertDescription>
									{createError.message}
									{createError.code && (
										<span className="block text-sm text-gray-500 mt-1">
											Código: {createError.code}
										</span>
									)}
								</AlertDescription>
							</Alert>
						)}
						<AddMemberForm onSubmit={handleSubmit} />
					</SheetContent>
				</Sheet>
			</div>

			{displayMembers.length === 0 ? (
				<Alert className="mb-4">
					<AlertCircle className="h-4 w-4" />
					<AlertTitle>Nenhum membro encontrado</AlertTitle>
					<AlertDescription>
						Esta organização não possui membros cadastrados.
					</AlertDescription>
				</Alert>
			) : (
				<DataTable columns={columns} data={displayMembers} />
			)}
		</div>
	);
}

export default MemberList;
