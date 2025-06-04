export const formatCurrency = (value: number | string) => {
	const numValue = typeof value === "string" ? parseFloat(value) : value;
	if (isNaN(numValue) || numValue === null || numValue === undefined) {
		console.warn("⚠️ Valor inválido para formatação de moeda:", value);
		return "⚠️ Deve ser apenas números";
	}
	return new Intl.NumberFormat("pt-BR", {
		style: "currency",
		currency: "BRL",
	}).format(numValue);
};

export const formatDate = (dateString: string) => {
	return new Date(dateString).toLocaleDateString("pt-BR");
};

export const translateStatus = (status: string) => {
	const statusMap: Record<string, string> = {
		paid: "Pago",
		pending: "Pendente",
		canceled: "Cancelado",
		expired: "Expirado",
		active: "Ativo",
		inactive: "Inativo",
		paused: "Pausado",
		default: "Padrão",
	};

	return statusMap[status] || status;
};

export const getStatusClass = (status: string) => {
	const statusClassMap: Record<string, string> = {
		paid: "bg-green-100 text-green-800",
		pending: "bg-yellow-100 text-yellow-800",
		canceled: "bg-red-100 text-red-800",
		expired: "bg-red-100 text-red-800",
		active: "bg-green-100 text-green-800",
		inactive: "bg-gray-100 text-gray-800",
		paused: "bg-blue-100 text-blue-800",
		default: "bg-blue-100 text-blue-800",
	};

	return statusClassMap[status] || "bg-gray-100 text-gray-800";
};
