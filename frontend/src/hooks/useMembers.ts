import { useQuery, useMutation, UseQueryOptions } from "@tanstack/react-query";
import { User } from "@/types";
import api from "@/services/api";
import { queryClient, queryKeys } from "@/services/queryClient";

interface MemberResponse {
	users: User[];
	total: number;
}

interface CreateMemberData {
	email: string;
	first_name: string;
	last_name: string;
	role: string;
}

interface UpdateMemberData {
	userId: string;
	role: string;
}

interface UseMembersOptions
	extends Partial<UseQueryOptions<MemberResponse, Error>> {
	enabled?: boolean;
}

export function useMembers(
	organizationId: string,
	options: UseMembersOptions = {}
) {
	// Query para buscar membros
	const query = useQuery<MemberResponse, Error>({
		queryKey: queryKeys.users.organization(organizationId),
		queryFn: async (): Promise<MemberResponse> => {
			const response = await api.get(`/organizations/${organizationId}/users`);
			return response.data;
		},
		enabled: Boolean(organizationId) && options.enabled !== false,
		staleTime: 1000 * 60 * 5, // 5 minutos
		...options,
	});

	// Mutation para adicionar membro
	const createMember = useMutation({
		mutationFn: async (newMember: CreateMemberData) => {
			const response = await api.post(
				`/organizations/${organizationId}/users`,
				newMember
			);
			return response.data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: queryKeys.users.organization(organizationId),
			});
		},
	});

	// Mutation para remover membro
	const removeMember = useMutation({
		mutationFn: async (userId: string) => {
			const response = await api.delete(
				`/organizations/${organizationId}/users/${userId}`
			);
			return response.data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: queryKeys.users.organization(organizationId),
			});
		},
	});

	// Mutation para atualizar função do membro
	const updateMemberRole = useMutation({
		mutationFn: async ({ userId, role }: UpdateMemberData) => {
			const response = await api.patch(
				`/organizations/${organizationId}/users/${userId}`,
				{ role }
			);
			return response.data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: queryKeys.users.organization(organizationId),
			});
		},
	});

	return {
		// Dados da query
		members: query.data?.users || [],
		total: query.data?.total || 0,
		isLoading: query.isLoading,
		isError: query.isError,
		error: query.error,
		refetch: query.refetch,

		// Mutations
		createMember,
		removeMember,
		updateMemberRole,

		// Status das mutations
		isCreating: createMember.isPending,
		isRemoving: removeMember.isPending,
		isUpdating: updateMemberRole.isPending,
	};
}
