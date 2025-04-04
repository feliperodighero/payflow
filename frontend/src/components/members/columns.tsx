"use client";

import { ColumnDef } from "@tanstack/react-table";
import { User } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { UserRole } from "@/types/enums";
import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const columns: ColumnDef<User>[] = [
	{
		id: "select",
		header: ({ table }) => (
			<Checkbox
				checked={
					table.getIsAllPageRowsSelected() ||
					(table.getIsSomePageRowsSelected() && "indeterminate")
				}
				onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
				aria-label="Selecionar todos"
			/>
		),
		cell: ({ row }) => (
			<Checkbox
				checked={row.getIsSelected()}
				onCheckedChange={(value) => row.toggleSelected(!!value)}
				aria-label="Selecionar linha"
			/>
		),
		enableSorting: false,
		enableHiding: false,
	},
	{
		accessorKey: "first_name",
		header: "Nome",
		cell: ({ row }) => {
			const lastName = row.original.last_name || "";
			return <div>{`${row.getValue("first_name")} ${lastName}`}</div>;
		},
	},
	{
		accessorKey: "email",
		header: "Email",
	},
	{
		accessorKey: "role",
		header: "Função",
		cell: ({ row }) => {
			const role = row.getValue("role") as UserRole;
			return (
				<Badge variant={role === UserRole.ADMIN ? "destructive" : "secondary"}>
					{role === UserRole.ADMIN ? "Administrador" : "Usuário"}
				</Badge>
			);
		},
	},
	{
		accessorKey: "is_verified",
		header: "Status",
		cell: ({ row }) => {
			const isVerified = row.getValue("is_verified") as boolean;
			return (
				<Badge variant={isVerified ? "default" : "outline"}>
					{isVerified ? "Verificado" : "Pendente"}
				</Badge>
			);
		},
	},
	{
		id: "actions",
		cell: ({ row }) => {
			const user = row.original;

			return (
				<DropdownMenu>
					<DropdownMenuTrigger asChild>
						<Button variant="ghost" className="h-8 w-8 p-0">
							<span className="sr-only">Abrir menu</span>
							<MoreHorizontal className="h-4 w-4" />
						</Button>
					</DropdownMenuTrigger>
					<DropdownMenuContent align="end">
						<DropdownMenuLabel>Ações</DropdownMenuLabel>
						<DropdownMenuItem
							onClick={() => navigator.clipboard.writeText(user.id)}
						>
							Copiar ID
						</DropdownMenuItem>
						<DropdownMenuItem>Editar usuário</DropdownMenuItem>
						<DropdownMenuItem className="text-red-600">
							Remover usuário
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
			);
		},
	},
];
