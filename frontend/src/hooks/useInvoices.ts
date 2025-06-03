import { useInvoiceContext } from "../context/InvoiceContext";

/**
 * Hook para acessar o contexto de invoices
 * @returns {Object} Objeto com os dados e métodos relacionados às invoices
 */
export const useInvoices = () => {
	const context = useInvoiceContext();
	return context;
};

export default useInvoices;
