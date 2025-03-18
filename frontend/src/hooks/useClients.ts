import { useClientContext } from "../context/ClientContext";

export function useClients() {
	const context = useClientContext();
	return context;
}

export default useClients;
