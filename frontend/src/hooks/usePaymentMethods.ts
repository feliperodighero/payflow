import { useState, useCallback, useEffect } from "react";
import { PaymentMethod } from "../types";
import { mockPaymentMethods } from "../mocks/paymentMethods";
import useAuth from "../hooks/useAuth";

// Flag para usar dados mockados ou API
const USE_MOCK = true;

export function usePaymentMethods() {
	const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const { isAuthenticated } = useAuth();

	// Carregar métodos de pagamento ao inicializar (apenas se estiver autenticado)
	useEffect(() => {
		if (isAuthenticated) {
			fetchPaymentMethods();
		}
	}, [isAuthenticated]);

	const fetchPaymentMethods = useCallback(async () => {
		try {
			setLoading(true);
			setError(null);

			let data: PaymentMethod[];

			if (USE_MOCK) {
				// Usar dados mockados com delay simulado
				await new Promise((resolve) => setTimeout(resolve, 500));
				data = mockPaymentMethods;
			} else {
				// Usar API real (implementar depois)
				data = []; // await paymentMethodService.getAll();
			}

			setPaymentMethods(data);
			return data;
		} catch (err) {
			const errorMessage =
				err instanceof Error
					? err.message
					: "Erro ao buscar métodos de pagamento";
			setError(errorMessage);
			throw err;
		} finally {
			setLoading(false);
		}
	}, []);

	const getClientPaymentMethods = useCallback(
		(clientId: string) => {
			return paymentMethods.filter((method) => method.clientId === clientId);
		},
		[paymentMethods]
	);

	return {
		paymentMethods,
		loading,
		error,
		fetchPaymentMethods,
		getClientPaymentMethods,
	};
}

export default usePaymentMethods;
