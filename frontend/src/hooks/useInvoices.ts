import { useInvoiceContext } from "../context/InvoiceContext";

export function useInvoices() {
	const context = useInvoiceContext();
	return context;
}

export default useInvoices;
