import React, {
	createContext,
	useContext,
	useState,
	useEffect,
	useCallback,
	ReactNode,
} from "react";
import { Product } from "../types";
import { plansService } from "../services/planService";
import useAuth from "../hooks/useAuth";

interface PlansContextData {
	plans: Product[];
	loading: boolean;
	error: string | null;
	fetchPlans: () => Promise<Product[]>;
	getPlan: (id: string) => Promise<Product>;
	createPlan: (
		plan: Omit<Product, "id" | "createdAt" | "updatedAt">
	) => Promise<Product>;
	updatePlan: (id: string, plan: Partial<Product>) => Promise<Product>;
	deletePlan: (id: string) => Promise<void>;
}

const PlansContext = createContext<PlansContextData>({} as PlansContextData);

export const PlansProvider: React.FC<{ children: ReactNode }> = ({
	children,
}) => {
	const [plans, setPlans] = useState<Product[]>([]);
	const [loading, setLoading] = useState<boolean>(false);
	const [error, setError] = useState<string | null>(null);
	const { isAuthenticated } = useAuth();

	const fetchPlans = useCallback(async () => {
		try {
			setLoading(true);
			setError(null);
			const data = await plansService.getAll();
			setPlans(data);
			return data;
		} catch (err) {
			const errorMessage =
				err instanceof Error ? err.message : "Erro ao buscar planos";
			setError(errorMessage);
			throw err;
		} finally {
			setLoading(false);
		}
	}, []);

	const getPlan = useCallback(async (id: string) => {
		try {
			const plan = await plansService.getById(id);
			if (!plan) {
				throw new Error(`Plano com ID ${id} não encontrado`);
			}
			return plan;
		} catch (err) {
			const errorMessage =
				err instanceof Error ? err.message : `Erro ao buscar plano ${id}`;
			throw new Error(errorMessage);
		}
	}, []);

	const createPlan = useCallback(
		async (plan: Omit<Product, "id" | "createdAt" | "updatedAt">) => {
			try {
				const newPlan = await plansService.create(plan);
				setPlans((prevPlans) => [...prevPlans, newPlan]);
				return newPlan;
			} catch (err) {
				const errorMessage =
					err instanceof Error ? err.message : "Erro ao criar plano";
				throw new Error(errorMessage);
			}
		},
		[]
	);

	const updatePlan = useCallback(async (id: string, plan: Partial<Product>) => {
		try {
			const updatedPlan = await plansService.update(id, plan);
			setPlans((prevPlans) =>
				prevPlans.map((p) => (p.id === id ? updatedPlan : p))
			);
			return updatedPlan;
		} catch (err) {
			const errorMessage =
				err instanceof Error ? err.message : `Erro ao atualizar plano ${id}`;
			throw new Error(errorMessage);
		}
	}, []);

	const deletePlan = useCallback(async (id: string) => {
		try {
			await plansService.delete(id);
			setPlans((prevPlans) => prevPlans.filter((plan) => plan.id !== id));
		} catch (err) {
			const errorMessage =
				err instanceof Error ? err.message : `Erro ao excluir plano ${id}`;
			throw new Error(errorMessage);
		}
	}, []);

	useEffect(() => {
		// Só busca planos se o usuário estiver autenticado
		if (isAuthenticated) {
			fetchPlans();
		}
	}, [fetchPlans, isAuthenticated]);

	return (
		<PlansContext.Provider
			value={{
				plans,
				loading,
				error,
				fetchPlans,
				getPlan,
				createPlan,
				updatePlan,
				deletePlan,
			}}
		>
			{children}
		</PlansContext.Provider>
	);
};

export const usePlansContext = () => {
	const context = useContext(PlansContext);

	if (!context) {
		throw new Error(
			"usePlansContext deve ser usado dentro de um PlansProvider"
		);
	}

	return context;
};

export default PlansContext;
