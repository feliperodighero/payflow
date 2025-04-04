import { useQuery, useMutation } from "@tanstack/react-query";
import { Organization } from "@/types";
import api from "@/services/api";
import { queryClient, queryKeys } from "@/services/queryClient";
import { useAuth } from "./useAuth";

export function useOrganization() {
	const { organizationId } = useAuth();

	// Query para buscar dados da organização
	const query = useQuery({
		queryKey: queryKeys.organizations.detail(organizationId || ""),
		queryFn: async (): Promise<Organization> => {
			const response = await api.get(`/organizations/${organizationId}`);
			return response.data;
		},
		enabled: Boolean(organizationId),
		staleTime: 1000 * 60 * 5, // 5 minutos
	});

	// Mutation para atualizar organização
	const updateOrganization = useMutation({
		mutationFn: async (data: Partial<Organization>) => {
			const response = await api.put(`/organizations/${organizationId}`, data);
			return response.data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: queryKeys.organizations.detail(organizationId || ""),
			});
		},
	});

	return {
		// Dados da query
		organization: query.data,
		isLoading: query.isLoading,
		isError: query.isError,
		error: query.error,
		refetch: query.refetch,

		// Mutations
		updateOrganization,
		isUpdating: updateOrganization.isPending,
	};
}
