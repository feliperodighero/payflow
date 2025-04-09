// Tipos base para respostas da API
export interface ApiResponse<T> {
	data: T;
	message?: string;
	status: number;
}

// Tipos base para paginação
export interface PaginatedResponse<T> {
	data: T[];
	total: number;
	page: number;
	limit: number;
	totalPages: number;
}

// Tipos base para erros da API
export interface ApiError {
	message: string;
	code: string;
	status: number;
	details?: Record<string, any>;
}

// Tipos base para parâmetros de consulta
export interface QueryParams {
	page?: number;
	limit?: number;
	sort?: string;
	order?: "asc" | "desc";
	search?: string;
	[key: string]: any;
}
