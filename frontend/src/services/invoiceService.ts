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

// Interface para criação de faturas (específica para o DTO do backend)
export interface CreateInvoiceDTO {
	customer: { id: string };
	subscription?: { id: string };
	amount: number;
	currency: string;
	dueDate: Date;
	status: string;
	paymentMethod: string;
	description?: string;
	gatewayReference?: string;
	externalInvoiceId?: string;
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

	// Método específico para criação com DTO
	async createInvoice(invoiceData: CreateInvoiceDTO): Promise<Invoice> {
		const response = await api.post("/invoices", invoiceData);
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
		// Primeiro busca a fatura atual para obter todos os dados necessários
		const currentInvoice = await this.getById(id);
		console.log("🔍 Current invoice:", currentInvoice);

		// Prepara os dados para update seguindo o formato do DTO
		const updateData = {
			customer: { id: currentInvoice.customer.id },
			subscription: currentInvoice.subscription
				? { id: currentInvoice.subscription.id }
				: undefined,
			amount: Number(currentInvoice.amount),
			currency: "BRL", // Default currency
			dueDate: new Date(currentInvoice.dueDate).toISOString(),
			status: "paid",
			paymentMethod: currentInvoice.paymentMethod,
			...(currentInvoice.gatewayReference && {
				gatewayReference: currentInvoice.gatewayReference,
			}),
		};

		console.log("📤 Sending update data:", updateData);

		try {
			const response = await api.put(`/invoices/${id}`, updateData);
			return response.data;
		} catch (error) {
			console.error("❌ Error in markAsPaid:", error);
			throw error;
		}
	},

	async cancel(id: string): Promise<Invoice> {
		// Primeiro busca a fatura atual para obter todos os dados necessários
		const currentInvoice = await this.getById(id);

		// Prepara os dados para update seguindo o formato do DTO
		const updateData = {
			customer: { id: currentInvoice.customer.id },
			subscription: currentInvoice.subscription
				? { id: currentInvoice.subscription.id }
				: undefined,
			amount: Number(currentInvoice.amount),
			currency: "BRL", // Default currency
			dueDate: new Date(currentInvoice.dueDate).toISOString(),
			status: "canceled",
			paymentMethod: currentInvoice.paymentMethod,
			...(currentInvoice.gatewayReference && {
				gatewayReference: currentInvoice.gatewayReference,
			}),
		};

		const response = await api.put(`/invoices/${id}`, updateData);
		return response.data;
	},
};

export default invoiceService;
