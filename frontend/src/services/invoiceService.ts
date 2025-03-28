import api from "./api";
import { Invoice } from "../types";
import authService from "./authService";

// Interface para parâmetros de filtro de faturas
export interface InvoiceFilterParams {
	status?: string;
	customerId?: string;
	minAmount?: number;
	maxAmount?: number;
	startDate?: string;
	endDate?: string;
	page?: number;
	limit?: number;
	sort?: string;
	order?: "ASC" | "DESC";
}

export const invoiceService = {
	async getAll(filters?: InvoiceFilterParams): Promise<Invoice[]> {
		const params = new URLSearchParams();

		// Adiciona filtros à query se existirem
		if (filters) {
			Object.entries(filters).forEach(([key, value]) => {
				if (value !== undefined && value !== null) {
					params.append(key, value.toString());
				}
			});
		}

		// Consulta usando os filtros definidos
		const query = params.toString() ? `?${params.toString()}` : "";
		const response = await api.get(`/invoices${query}`);
		return response.data;
	},

	async getById(id: string): Promise<Invoice> {
		const response = await api.get(`/invoices/${id}`);
		return response.data;
	},

	async getByClientId(clientId: string): Promise<Invoice[]> {
		const response = await api.get(`/clients/${clientId}/invoices`);
		return response.data;
	},

	async create(invoice: Omit<Invoice, "id" | "createdAt">): Promise<Invoice> {
		// Obtém ID da organização do token se disponível
		const tokenInfo = authService.decodeToken();

		// Certifica-se que o invoice tem a propriedade organization
		const invoiceData = { ...invoice };

		// Se o invoice não tiver organization e o token tiver organizationId,
		// adiciona a organização automaticamente
		if (
			tokenInfo?.organizationId &&
			(!invoiceData.organization || !invoiceData.organization.id)
		) {
			invoiceData.organization = {
				id: tokenInfo.organizationId,
			};
		}

		const response = await api.post("/invoices", invoiceData);
		return response.data;
	},

	async update(id: string, invoice: Partial<Invoice>): Promise<Invoice> {
		const response = await api.put(`/invoices/${id}`, invoice);
		return response.data;
	},

	async delete(id: string): Promise<void> {
		await api.delete(`/invoices/${id}`);
	},

	async markAsPaid(id: string): Promise<Invoice> {
		const response = await api.put(`/invoices/${id}/pay`, {
			paidAt: new Date().toISOString(),
			status: "paid",
		});
		return response.data;
	},

	async cancel(id: string): Promise<Invoice> {
		const response = await api.put(`/invoices/${id}/cancel`, {
			status: "canceled",
		});
		return response.data;
	},
};

export default invoiceService;
