import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MemberList } from "@/components/MemberList";
import { OrganizationInfo } from "@/components/organization/OrganizationInfo";
import { useAuth } from "@/hooks/useAuth";

export function OrganizationsPage() {
	const navigate = useNavigate();
	const { organizationId } = useAuth();

	useEffect(() => {
		// Verificar permissões para acessar esta página
		if (!organizationId) {
			navigate("/");
		}
	}, [organizationId, navigate]);

	return (
		<div className="container bg-white p-6 space-y-10">
			<OrganizationInfo />
			<MemberList />
		</div>
	);
}

export default OrganizationsPage;
