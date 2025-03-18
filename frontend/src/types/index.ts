export interface Client {
	id: string;
	name: string;
	email: string;
	phone: string;
	document: string;
	country: string;
	status: string;
	createdAt: string;
	updatedAt?: string;
	notes?: string;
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
