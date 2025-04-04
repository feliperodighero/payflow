import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			staleTime: 1000 * 60 * 5, // 5 minutos
			retry: 2,
			refetchOnWindowFocus: true,
			refetchOnMount: true,
		},
		mutations: {
			retry: 2,
		},
	},
});

// Chaves de query centralizadas
export const queryKeys = {
	auth: {
		user: ["auth", "user"],
		session: ["auth", "session"],
	},
	users: {
		all: ["users"],
		detail: (id: string) => ["users", id],
		organization: (orgId: string) => ["users", "organization", orgId],
	},
	customers: {
		all: ["customers"],
		detail: (id: string) => ["customers", id],
		organization: (orgId: string) => ["customers", "organization", orgId],
	},
	invoices: {
		all: ["invoices"],
		detail: (id: string) => ["invoices", id],
		customer: (customerId: string) => ["invoices", "customer", customerId],
	},
	subscriptions: {
		all: ["subscriptions"],
		detail: (id: string) => ["subscriptions", id],
		customer: (customerId: string) => ["subscriptions", "customer", customerId],
	},
	organizations: {
		all: ["organizations"],
		detail: (id: string) => ["organizations", id],
	},
} as const;
