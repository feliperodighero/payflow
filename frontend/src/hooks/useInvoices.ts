import { useState, useCallback, useEffect } from "react";
import { Invoice } from "../types";
import { mockInvoices } from "../mocks/invoices";

// Flag para usar dados mockados ou API
const USE_MOCK = true;

export function useInvoices() {
	const [invoices, setInvoices] = useState<Invoice[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	// Carregar faturas ao inicializar
	useEffect(() => {
		fetchInvoices();
	}, []);

	const fetchInvoices = useCallback(async () => {
		try {
			setLoading(true);
			setError(null);

			let data: Invoice[];

			if (USE_MOCK) {
				// Usar dados mockados com delay simulado
				await new Promise((resolve) => setTimeout(resolve, 500));
				data = mockInvoices;
			} else {
				// Usar API real (implementar depois)
				data = []; // await invoiceService.getAll();
			}

			setInvoices(data);
			return data;
		} catch (err) {
			const errorMessage =
				err instanceof Error ? err.message : "Erro ao buscar faturas";
			setError(errorMessage);
			throw err;
		} finally {
			setLoading(false);
		}
	}, []);

	const getClientInvoices = useCallback(
		(clientId: string) => {
			return invoices.filter((invoice) => invoice.clientId === clientId);
		},
		[invoices]
	);

	return {
		invoices,
		loading,
		error,
		fetchInvoices,
		getClientInvoices,
	};
}

export default useInvoices;
