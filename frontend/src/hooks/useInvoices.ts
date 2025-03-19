import { Invoice } from "../types";

export default function useInvoices() {
	// Mock function that returns empty array
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	const getClientInvoices = (clientId: string): Invoice[] => {
		return [];
	};

	return {
		getClientInvoices,
	};
}
