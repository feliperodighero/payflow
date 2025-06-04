import React, {
	createContext,
	useContext,
	useState,
	useEffect,
	useCallback,
	ReactNode,
} from "react";
import { Invoice } from "../types";
import { invoiceService, CreateInvoiceDTO } from "../services/invoiceService";
import useAuth from "../hooks/useAuth";

interface InvoiceContextData {
	invoices: Invoice[];
	loading: boolean;
	error: string | null;
	fetchInvoices: () => Promise<Invoice[]>;
	getInvoice: (id: string) => Promise<Invoice>;
	getClientInvoices: (clientId: string) => Promise<Invoice[]>;
	createInvoice: (
		invoice: Omit<Invoice, "id" | "createdAt">
	) => Promise<Invoice>;
	createInvoiceFromDTO: (invoiceData: CreateInvoiceDTO) => Promise<Invoice>;
	updateInvoice: (id: string, invoice: Partial<Invoice>) => Promise<Invoice>;
	deleteInvoice: (id: string) => Promise<void>;
	markAsPaid: (id: string) => Promise<Invoice>;
	cancelInvoice: (id: string) => Promise<Invoice>;
}

const InvoiceContext = createContext<InvoiceContextData>(
	{} as InvoiceContextData
);

export const InvoiceProvider: React.FC<{ children: ReactNode }> = ({
	children,
}) => {
	const [invoices, setInvoices] = useState<Invoice[]>([]);
	const [loading, setLoading] = useState<boolean>(false);
	const [error, setError] = useState<string | null>(null);
	const { isAuthenticated } = useAuth();

	const fetchInvoices = useCallback(async () => {
		try {
			setLoading(true);
			setError(null);
			const data = await invoiceService.getAll();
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

	const getInvoice = useCallback(async (id: string) => {
		try {
			const invoice = await invoiceService.getById(id);
			if (!invoice) {
				throw new Error(`Fatura com ID ${id} não encontrada`);
			}
			return invoice;
		} catch (err) {
			const errorMessage =
				err instanceof Error ? err.message : `Erro ao buscar fatura ${id}`;
			throw new Error(errorMessage);
		}
	}, []);

	const getClientInvoices = useCallback(async (clientId: string) => {
		try {
			// Tente buscar as faturas do cliente
			const invoices = await invoiceService.getByClientId(clientId);
			return invoices;
		} catch (err) {
			const errorMessage =
				err instanceof Error
					? err.message
					: `Erro ao buscar faturas do cliente ${clientId}`;

			// Se o erro for de cliente não encontrado, propagamos o erro para ser tratado pelo ErrorBoundary
			if (
				err instanceof Error &&
				(err.message.includes("Cliente não encontrado") ||
					err.message.includes("Cliente com ID"))
			) {
				throw new Error(`Cliente com ID ${clientId} não encontrado`);
			}

			// Para outros erros
			throw new Error(errorMessage);
		}
	}, []);

	const createInvoice = useCallback(
		async (invoice: Omit<Invoice, "id" | "createdAt">) => {
			try {
				const newInvoice = await invoiceService.create(invoice);
				setInvoices((prevInvoices) => [...prevInvoices, newInvoice]);
				return newInvoice;
			} catch (err) {
				const errorMessage =
					err instanceof Error ? err.message : "Erro ao criar fatura";
				throw new Error(errorMessage);
			}
		},
		[]
	);

	const createInvoiceFromDTO = useCallback(
		async (invoiceData: CreateInvoiceDTO) => {
			try {
				const newInvoice = await invoiceService.createInvoice(invoiceData);
				setInvoices((prevInvoices) => [...prevInvoices, newInvoice]);
				return newInvoice;
			} catch (err) {
				const errorMessage =
					err instanceof Error ? err.message : "Erro ao criar fatura";
				throw new Error(errorMessage);
			}
		},
		[]
	);

	const updateInvoice = useCallback(
		async (id: string, invoice: Partial<Invoice>) => {
			try {
				const updatedInvoice = await invoiceService.update(id, invoice);
				setInvoices((prevInvoices) =>
					prevInvoices.map((i) => (i.id === id ? updatedInvoice : i))
				);
				return updatedInvoice;
			} catch (err) {
				const errorMessage =
					err instanceof Error ? err.message : `Erro ao atualizar fatura ${id}`;
				throw new Error(errorMessage);
			}
		},
		[]
	);

	const deleteInvoice = useCallback(async (id: string) => {
		try {
			await invoiceService.delete(id);
			setInvoices((prevInvoices) =>
				prevInvoices.filter((invoice) => invoice.id !== id)
			);
		} catch (err) {
			const errorMessage =
				err instanceof Error ? err.message : `Erro ao excluir fatura ${id}`;
			throw new Error(errorMessage);
		}
	}, []);

	const markAsPaid = useCallback(async (id: string) => {
		try {
			const paidInvoice = await invoiceService.markAsPaid(id);
			setInvoices((prevInvoices) =>
				prevInvoices.map((i) => (i.id === id ? paidInvoice : i))
			);
			return paidInvoice;
		} catch (err) {
			const errorMessage =
				err instanceof Error
					? err.message
					: `Erro ao marcar fatura ${id} como paga`;
			throw new Error(errorMessage);
		}
	}, []);

	const cancelInvoice = useCallback(async (id: string) => {
		try {
			const canceledInvoice = await invoiceService.cancel(id);
			setInvoices((prevInvoices) =>
				prevInvoices.map((i) => (i.id === id ? canceledInvoice : i))
			);
			return canceledInvoice;
		} catch (err) {
			const errorMessage =
				err instanceof Error ? err.message : `Erro ao cancelar fatura ${id}`;
			throw new Error(errorMessage);
		}
	}, []);

	useEffect(() => {
		// Só busca faturas se o usuário estiver autenticado
		if (isAuthenticated) {
			fetchInvoices();
		}
	}, [fetchInvoices, isAuthenticated]);

	return (
		<InvoiceContext.Provider
			value={{
				invoices,
				loading,
				error,
				fetchInvoices,
				getInvoice,
				getClientInvoices,
				createInvoice,
				createInvoiceFromDTO,
				updateInvoice,
				deleteInvoice,
				markAsPaid,
				cancelInvoice,
			}}
		>
			{children}
		</InvoiceContext.Provider>
	);
};

export const useInvoiceContext = () => {
	const context = useContext(InvoiceContext);

	if (!context) {
		throw new Error(
			"useInvoiceContext deve ser usado dentro de um InvoiceProvider"
		);
	}

	return context;
};

export default InvoiceContext;
