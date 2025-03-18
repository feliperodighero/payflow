export interface Client {
	id: string;
	name: string;
	email: string;
	phone: string;
	createdAt: string;
	updatedAt?: string;
	notes?: string;
	status?: "active" | "inactive";
}

export interface User {
	id: string;
	name: string;
	email: string;
	role: "admin" | "user";
}

export interface ApiError {
	message: string;
	status: number;
}

export interface ApiResponse<T> {
	data: T;
	message?: string;
	success: boolean;
}
