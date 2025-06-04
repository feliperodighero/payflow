import api from "./api";
import { Customer } from "../types";
import authService from "./authService";
import { AxiosError } from "axios";

// DTO para criação de cliente a partir do modal
export interface CreateCustomerDTO {
	name: string;
	email: string;
	phone?: string;
	taxId: string;
	taxIdType: string;
	country: string;
}

// DTO para atualização de cliente
export interface UpdateCustomerDTO {
	name?: string;
	email?: string;
	phone?: string;
	taxId?: string;
	taxIdType?: string;
	country?: string;
}

interface UserWithOrganization {
	id: string;
	email: string;
	organization?: {
		id: string;
	};
}

export const customerService = {
	async getAll(): Promise<Customer[]> {
		try {
			console.log("[customerService] Iniciando busca de clientes");

			// Verificar e renovar acesso à organização
			const hasOrgAccess = await authService.checkOrganizationAccess();
			if (!hasOrgAccess) {
				console.error(
					"[customerService] Sem acesso à organização para buscar clientes"
				);
				throw new Error(
					"Você não tem acesso à organização. Por favor, faça login novamente."
				);
			}

			// Obtém ID da organização do token atualizado
			const tokenInfo = authService.decodeToken();
			console.log("[customerService] Token atualizado:", tokenInfo);

			// Verifica se o token agora contém informações de organização
			if (tokenInfo?.organizationId) {
				console.log(
					"[customerService] Usando organizationId do token:",
					tokenInfo.organizationId
				);
				// Adiciona o ID da organização como parâmetro de consulta
				const response = await api.get(
					`/customers?organizationId=${tokenInfo.organizationId}`
				);
				console.log(
					"[customerService] Clientes obtidos com sucesso usando organizationId"
				);
				return response.data;
			} else {
				console.log(
					"[customerService] Token ainda não contém organizationId mesmo após renovação"
				);

				// Última tentativa: buscar todos os clientes e deixar o backend filtrar pela organização
				// via token
				console.log(
					"[customerService] Tentando buscar clientes sem especificar organizationId"
				);
				const response = await api.get("/customers");
				console.log(
					"[customerService] Clientes obtidos com sucesso sem especificar organizationId"
				);
				return response.data;
			}
		} catch (error) {
			console.error("[customerService] Erro ao buscar clientes:", error);

			// Se houver erro de autenticação, tentar renovar o token uma vez
			if (error && typeof error === "object" && "response" in error) {
				const axiosError = error as AxiosError;
				if (axiosError.response?.status === 401) {
					console.log(
						"[customerService] Erro 401 - Token inválido ou expirado"
					);

					// Limpar dados da sessão para forçar um novo login
					console.log(
						"[customerService] Limpando dados de autenticação após erro 401"
					);
					authService.clearAuth();
					throw new Error("Sessão expirada. Por favor, faça login novamente.");
				}
			}

			// Se não for possível recuperar da falha, propaga o erro
			throw error;
		}
	},

	async getById(id: string): Promise<Customer> {
		try {
			// Verificar e renovar acesso à organização
			const hasOrgAccess = await authService.checkOrganizationAccess();
			if (!hasOrgAccess) {
				console.error(
					`[customerService] Sem acesso à organização para buscar cliente ${id}`
				);
				throw new Error(
					"Você não tem acesso à organização. Por favor, faça login novamente."
				);
			}

			const response = await api.get(`/customers/${id}`);
			return response.data;
		} catch (error) {
			console.error(`[customerService] Erro ao buscar cliente ${id}:`, error);
			throw error;
		}
	},

	async create(
		customer: Omit<Customer, "id" | "createdAt" | "updatedAt" | "organization">
	): Promise<Customer> {
		try {
			// Verificar e renovar acesso à organização
			const hasOrgAccess = await authService.checkOrganizationAccess();
			if (!hasOrgAccess) {
				console.error(
					"[customerService] Sem acesso à organização para criar cliente"
				);
				throw new Error(
					"Você não tem acesso à organização. Por favor, faça login novamente."
				);
			}

			// Obtém ID da organização do token que já deve estar atualizado
			const tokenInfo = authService.decodeToken();
			console.log("[customerService] Token ao criar cliente:", tokenInfo);

			// Prepara os dados do cliente incluindo a organização
			const customerData = { ...customer };

			const response = await api.post("/customers", customerData);
			return response.data;
		} catch (error) {
			console.error("[customerService] Erro ao criar cliente:", error);
			throw error;
		}
	},

	async createFromDTO(customerData: CreateCustomerDTO): Promise<Customer> {
		try {
			// Verificar e renovar acesso à organização
			const hasOrgAccess = await authService.checkOrganizationAccess();
			if (!hasOrgAccess) {
				console.error(
					"[customerService] Sem acesso à organização para criar cliente"
				);
				throw new Error(
					"Você não tem acesso à organização. Por favor, faça login novamente."
				);
			}

			console.log("[customerService] Criando cliente via DTO:", customerData);

			const response = await api.post("/customers", customerData);
			return response.data;
		} catch (error) {
			console.error("[customerService] Erro ao criar cliente via DTO:", error);
			throw error;
		}
	},

	async update(id: string, customer: Partial<Customer>): Promise<Customer> {
		try {
			// Verificar e renovar acesso à organização
			const hasOrgAccess = await authService.checkOrganizationAccess();
			if (!hasOrgAccess) {
				console.error(
					`[customerService] Sem acesso à organização para atualizar cliente ${id}`
				);
				throw new Error(
					"Você não tem acesso à organização. Por favor, faça login novamente."
				);
			}

			const response = await api.put(`/customers/${id}`, customer);
			return response.data;
		} catch (error) {
			console.error(
				`[customerService] Erro ao atualizar cliente ${id}:`,
				error
			);
			throw error;
		}
	},

	async updateFromDTO(
		id: string,
		customerData: UpdateCustomerDTO
	): Promise<Customer> {
		try {
			// Verificar e renovar acesso à organização
			const hasOrgAccess = await authService.checkOrganizationAccess();
			if (!hasOrgAccess) {
				console.error(
					`[customerService] Sem acesso à organização para atualizar cliente ${id}`
				);
				throw new Error(
					"Você não tem acesso à organização. Por favor, faça login novamente."
				);
			}

			console.log(
				`[customerService] Atualizando cliente ${id} via DTO:`,
				customerData
			);

			const response = await api.put(`/customers/${id}`, customerData);
			return response.data;
		} catch (error) {
			console.error(
				`[customerService] Erro ao atualizar cliente ${id} via DTO:`,
				error
			);
			throw error;
		}
	},

	async delete(id: string): Promise<void> {
		try {
			// Verificar e renovar acesso à organização
			const hasOrgAccess = await authService.checkOrganizationAccess();
			if (!hasOrgAccess) {
				console.error(
					`[customerService] Sem acesso à organização para excluir cliente ${id}`
				);
				throw new Error(
					"Você não tem acesso à organização. Por favor, faça login novamente."
				);
			}

			await api.delete(`/customers/${id}`);
		} catch (error) {
			console.error(`[customerService] Erro ao excluir cliente ${id}:`, error);
			throw error;
		}
	},
};

export default customerService;
