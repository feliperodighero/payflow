import { usePlansContext } from "../context/PlansContext";

/**
 * Hook para acessar o contexto de planos
 * @returns {Object} Objeto com os dados e métodos relacionados aos planos
 */
export const usePlans = () => {
	const context = usePlansContext();
	return context;
};

export default usePlans;
