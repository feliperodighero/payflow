import React, {
	createContext,
	useContext,
	useState,
	useEffect,
	useCallback,
	ReactNode,
} from "react";
import { Subscription } from "../types";
import { subscriptionService } from "../services/subscriptionService";
import useAuth from "../hooks/useAuth";

interface SubscriptionContextData {
	subscriptions: Subscription[];
	loading: boolean;
	error: string | null;
	fetchSubscriptions: () => Promise<Subscription[]>;
	getSubscription: (id: string) => Promise<Subscription>;
	getClientSubscriptions: (clientId: string) => Promise<Subscription[]>;
	createSubscription: (
		subscription: Omit<Subscription, "id" | "createdAt">
	) => Promise<Subscription>;
	updateSubscription: (
		id: string,
		subscription: Partial<Subscription>
	) => Promise<Subscription>;
	deleteSubscription: (id: string) => Promise<void>;
	cancelSubscription: (id: string) => Promise<Subscription>;
	pauseSubscription: (id: string) => Promise<Subscription>;
	activateSubscription: (id: string) => Promise<Subscription>;
}

const SubscriptionContext = createContext<SubscriptionContextData>(
	{} as SubscriptionContextData
);

export const SubscriptionProvider: React.FC<{ children: ReactNode }> = ({
	children,
}) => {
	const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
	const [loading, setLoading] = useState<boolean>(false);
	const [error, setError] = useState<string | null>(null);
	const { isAuthenticated } = useAuth();

	const fetchSubscriptions = useCallback(async () => {
		try {
			setLoading(true);
			setError(null);
			const data = await subscriptionService.getAll();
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

	const getSubscription = useCallback(async (id: string) => {
		try {
			const subscription = await subscriptionService.getById(id);
			if (!subscription) {
				throw new Error(`Assinatura com ID ${id} não encontrada`);
			}
			return subscription;
		} catch (err) {
			const errorMessage =
				err instanceof Error ? err.message : `Erro ao buscar assinatura ${id}`;
			throw new Error(errorMessage);
		}
	}, []);

	const getClientSubscriptions = useCallback(async (clientId: string) => {
		try {
			const subscriptions = await subscriptionService.getByClientId(clientId);
			return subscriptions;
		} catch (err) {
			const errorMessage =
				err instanceof Error
					? err.message
					: `Erro ao buscar assinaturas do cliente ${clientId}`;

			if (
				err instanceof Error &&
				(err.message.includes("Cliente não encontrado") ||
					err.message.includes("Cliente com ID"))
			) {
				throw new Error(`Cliente com ID ${clientId} não encontrado`);
			}

			throw new Error(errorMessage);
		}
	}, []);

	const createSubscription = useCallback(
		async (subscription: Omit<Subscription, "id" | "createdAt">) => {
			try {
				const newSubscription = await subscriptionService.create(subscription);
				setSubscriptions((prevSubscriptions) => [
					...prevSubscriptions,
					newSubscription,
				]);
				return newSubscription;
			} catch (err) {
				const errorMessage =
					err instanceof Error ? err.message : "Erro ao criar assinatura";
				throw new Error(errorMessage);
			}
		},
		[]
	);

	const updateSubscription = useCallback(
		async (id: string, subscription: Partial<Subscription>) => {
			try {
				const updatedSubscription = await subscriptionService.update(
					id,
					subscription
				);
				setSubscriptions((prevSubscriptions) =>
					prevSubscriptions.map((s) => (s.id === id ? updatedSubscription : s))
				);
				return updatedSubscription;
			} catch (err) {
				const errorMessage =
					err instanceof Error
						? err.message
						: `Erro ao atualizar assinatura ${id}`;
				throw new Error(errorMessage);
			}
		},
		[]
	);

	const deleteSubscription = useCallback(async (id: string) => {
		try {
			await subscriptionService.delete(id);
			setSubscriptions((prevSubscriptions) =>
				prevSubscriptions.filter((subscription) => subscription.id !== id)
			);
		} catch (err) {
			const errorMessage =
				err instanceof Error ? err.message : `Erro ao excluir assinatura ${id}`;
			throw new Error(errorMessage);
		}
	}, []);

	const cancelSubscription = useCallback(async (id: string) => {
		try {
			const canceledSubscription = await subscriptionService.cancel(id);
			setSubscriptions((prevSubscriptions) =>
				prevSubscriptions.map((s) => (s.id === id ? canceledSubscription : s))
			);
			return canceledSubscription;
		} catch (err) {
			const errorMessage =
				err instanceof Error
					? err.message
					: `Erro ao cancelar assinatura ${id}`;
			throw new Error(errorMessage);
		}
	}, []);

	const pauseSubscription = useCallback(async (id: string) => {
		try {
			const pausedSubscription = await subscriptionService.pause(id);
			setSubscriptions((prevSubscriptions) =>
				prevSubscriptions.map((s) => (s.id === id ? pausedSubscription : s))
			);
			return pausedSubscription;
		} catch (err) {
			const errorMessage =
				err instanceof Error ? err.message : `Erro ao pausar assinatura ${id}`;
			throw new Error(errorMessage);
		}
	}, []);

	const activateSubscription = useCallback(async (id: string) => {
		try {
			const activatedSubscription = await subscriptionService.activate(id);
			setSubscriptions((prevSubscriptions) =>
				prevSubscriptions.map((s) => (s.id === id ? activatedSubscription : s))
			);
			return activatedSubscription;
		} catch (err) {
			const errorMessage =
				err instanceof Error ? err.message : `Erro ao ativar assinatura ${id}`;
			throw new Error(errorMessage);
		}
	}, []);

	useEffect(() => {
		// Só busca assinaturas se o usuário estiver autenticado
		if (isAuthenticated) {
			fetchSubscriptions();
		}
	}, [fetchSubscriptions, isAuthenticated]);

	return (
		<SubscriptionContext.Provider
			value={{
				subscriptions,
				loading,
				error,
				fetchSubscriptions,
				getSubscription,
				getClientSubscriptions,
				createSubscription,
				updateSubscription,
				deleteSubscription,
				cancelSubscription,
				pauseSubscription,
				activateSubscription,
			}}
		>
			{children}
		</SubscriptionContext.Provider>
	);
};

export const useSubscriptionContext = () => {
	const context = useContext(SubscriptionContext);

	if (!context) {
		throw new Error(
			"useSubscriptionContext deve ser usado dentro de um SubscriptionProvider"
		);
	}

	return context;
};

export default SubscriptionContext;
