import React, {
	createContext,
	useContext,
	ReactNode,
	useCallback,
	useEffect,
} from "react";
import { Customer } from "../types";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../services/queryClient";
import {
	customerService,
	CreateCustomerDTO,
	UpdateCustomerDTO,
} from "../services/customerService";
import useAuth from "../hooks/useAuth";

interface CustomerContextData {
	customers: Customer[];
	loading: boolean;
	error: string | null;
	fetchCustomers: () => Promise<Customer[]>;
	getCustomer: (id: string) => Promise<Customer>;
	createCustomer: (
		customer: Omit<Customer, "id" | "createdAt" | "updatedAt" | "organization">
	) => Promise<Customer>;
	createCustomerFromDTO: (customerData: CreateCustomerDTO) => Promise<Customer>;
	updateCustomer: (
		id: string,
		customer: Partial<Customer>
	) => Promise<Customer>;
	updateCustomerFromDTO: (
		id: string,
		customerData: UpdateCustomerDTO
	) => Promise<Customer>;
	deleteCustomer: (id: string) => Promise<void>;
	hasOrganizationAccess: boolean;
}

// Mudando para exportação nomeada para compatibilidade com Fast Refresh
export const CustomerContext = createContext<CustomerContextData>(
	{} as CustomerContextData
);

interface CustomerProviderProps {
	children: ReactNode;
}

export function CustomerProvider({ children }: CustomerProviderProps) {
	const { isAuthenticated, checkOrgAccess } = useAuth();
	const [hasOrganizationAccess, setHasOrganizationAccess] =
		React.useState<boolean>(false);

	// Verificar acesso à organização quando o usuário estiver autenticado
	useEffect(() => {
		async function verifyOrgAccess() {
			if (isAuthenticated) {
				console.log("[CustomerContext] Verificando acesso à organização");
				const hasAccess = await checkOrgAccess();
				setHasOrganizationAccess(hasAccess);
				console.log("[CustomerContext] Acesso à organização:", hasAccess);
			} else {
				setHasOrganizationAccess(false);
			}
		}

		verifyOrgAccess();
	}, [isAuthenticated, checkOrgAccess]);

	// Query para listar clientes
	const customersQuery = useQuery({
		queryKey: ["customers"],
		queryFn: () => customerService.getAll(),
		staleTime: 5 * 60 * 1000, // 5 minutos
		enabled: isAuthenticated && hasOrganizationAccess, // Só busca se o usuário estiver autenticado e tiver acesso
		retry: false, // Não tenta novamente se falhar para evitar loops
	});

	// Função para obter um cliente específico
	const getCustomer = useCallback((id: string) => {
		return queryClient.fetchQuery({
			queryKey: ["customer", id],
			queryFn: () => customerService.getById(id),
			staleTime: 5 * 60 * 1000,
		});
	}, []);

	// Função para buscar clientes de forma manual
	const fetchCustomers = useCallback(async () => {
		try {
			// Verificar acesso antes de buscar
			const hasAccess = await checkOrgAccess();
			if (!hasAccess) {
				throw new Error(
					"Sem acesso à organização. Por favor, faça login novamente."
				);
			}

			return await customerService.getAll();
		} catch (error) {
			console.error("[CustomerContext] Erro ao buscar clientes:", error);
			throw error;
		}
	}, [checkOrgAccess]);

	return (
		<CustomerContext.Provider
			value={{
				customers: customersQuery.data || [],
				loading: customersQuery.isLoading,
				error: customersQuery.error
					? (customersQuery.error as Error).message
					: null,
				fetchCustomers,
				getCustomer,
				createCustomer: async (customer) => customerService.create(customer),
				createCustomerFromDTO: async (customerData) =>
					customerService.createFromDTO(customerData),
				updateCustomer: async (id, customer) =>
					customerService.update(id, customer),
				updateCustomerFromDTO: async (id, customerData) =>
					customerService.updateFromDTO(id, customerData),
				deleteCustomer: async (id) => customerService.delete(id),
				hasOrganizationAccess,
			}}
		>
			{children}
		</CustomerContext.Provider>
	);
}

export function useCustomerContext(): CustomerContextData {
	const context = useContext(CustomerContext);

	if (!context) {
		throw new Error(
			"useCustomerContext deve ser usado dentro de um CustomerProvider"
		);
	}

	return context;
}
