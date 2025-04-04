import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import authService from "@/services/authService";
import { User, Organization } from "@/types";
import { Input } from "@/components/ui/input";
import { MemberList } from "@/components/MemberList";
import { useQuery } from "@tanstack/react-query";

export function OrganizationsPage() {
	const navigate = useNavigate();

	//fetch users from organization

	// Funções necessárias:
	// listar informações da org
	// listar membros da org e suas roles
	// convidar membros

	return (
		<div>
			<div className=" mx-auto">
				<div className="flex items-center justify-between mb-8">
					<div>
						<h1 className="text-2xl font-semibold">Organização</h1>
					</div>
				</div>
			</div>
			<OrganizationInfo />
			<MemberList />
		</div>
	);
}

export default OrganizationsPage;
