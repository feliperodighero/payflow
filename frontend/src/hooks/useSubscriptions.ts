import { useSubscriptionContext } from "../context/SubscriptionContext";

/**
 * Hook para acessar o contexto de subscriptions
 * @returns {Object} Objeto com os dados e métodos relacionados às assinaturas
 */
export function useSubscriptions() {
	const context = useSubscriptionContext();
	return context;
}

export default useSubscriptions;
