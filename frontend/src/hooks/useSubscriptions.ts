import { useState, useCallback, useEffect } from "react";
import { Subscription } from "../types";
import { mockSubscriptions } from "../mocks/subscriptions";
import useAuth from "../hooks/useAuth";

// Flag para usar dados mockados ou API
const USE_MOCK = true;

export function useSubscriptions() {
	const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const { isAuthenticated } = useAuth();

	// Carregar assinaturas ao inicializar (apenas se estiver autenticado)
	useEffect(() => {
		if (isAuthenticated) {
			fetchSubscriptions();
		}
	}, [isAuthenticated]);

	const fetchSubscriptions = useCallback(async () => {
		try {
			setLoading(true);
			setError(null);

			let data: Subscription[];

			if (USE_MOCK) {
				// Usar dados mockados com delay simulado
				await new Promise((resolve) => setTimeout(resolve, 500));
				data = mockSubscriptions;
			} else {
				// Usar API real (implementar depois)
				data = []; // await subscriptionService.getAll();
			}

			setSubscriptions(data);
			return data;
		} catch (err) {
			const errorMessage =
				err instanceof Error ? err.message : "Erro ao buscar assinaturas";
			setError(errorMessage);
			throw err;
		} finally {
			setLoading(false);
		}
	}, []);

	const getClientSubscriptions = useCallback(
		(clientId: string) => {
			return subscriptions.filter(
				(subscription) => subscription.clientId === clientId
			);
		},
		[subscriptions]
	);

	return {
		subscriptions,
		loading,
		error,
		fetchSubscriptions,
		getClientSubscriptions,
	};
}

export default useSubscriptions;
