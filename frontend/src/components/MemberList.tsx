"use client";

import { useState } from "react";
import { columns } from "./members/columns";
import { DataTable } from "./members/data-table";
import { Button } from "./ui/button";
import { PlusCircle } from "lucide-react";
import { useMembers } from "@/hooks/useMembers";
import { useAuth } from "@/hooks/useAuth";
import {
	Sheet,
	SheetContent,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "./ui/sheet";
import { AddMemberForm } from "./members/AddMemberForm";

export function MemberList() {
	const { organization } = useAuth();
	const { members, isLoading, error, createMember } = useMembers(
		organization?.id || ""
	);
	const [isModalOpen, setIsModalOpen] = useState(false);

	if (isLoading) {
		return <div>Carregando...</div>;
	}

	if (error) {
		return <div>Erro ao carregar membros: {error.message}</div>;
	}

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
						<AddMemberForm
							onSubmit={async (data) => {
								await createMember.mutateAsync(data);
								setIsModalOpen(false);
							}}
						/>
					</SheetContent>
				</Sheet>
			</div>
			<DataTable columns={columns} data={members} />
		</div>
	);
}

export default MemberList;
