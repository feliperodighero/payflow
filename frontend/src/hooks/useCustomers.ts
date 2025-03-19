import { useCustomerContext } from "../context/CustomerContext";

export function useCustomers() {
	const context = useCustomerContext();
	return context;
}

export default useCustomers;
