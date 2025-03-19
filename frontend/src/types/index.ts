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

export interface Customer {
	id: string;
	name: string;
	email: string;
	phone: string;
	document: string;
	docType: string;
	country: string;
	createdAt: string;
	updatedAt: string;
	organization: {
		id: string;
	};
}

export interface Invoice {
	id: string;
	clientId: string;
	value: number;
	status: "pending" | "paid" | "expired" | "canceled";
	dueDate: string;
	createdAt: string;
	paidAt?: string;
}

export interface PaymentMethod {
	id: string;
	clientId: string;
	type: "credit_card" | "bank_account" | "pix" | "boleto";
	brand?: string;
	lastFour?: string;
	holderName?: string;
	expiryDate?: string;
	isDefault: boolean;
	createdAt: string;
}

export interface Subscription {
	id: string;
	clientId: string;
	name: string;
	status: "active" | "inactive" | "canceled" | "paused";
	price: number;
	frequency: "monthly" | "yearly" | "quarterly";
	nextBillingDate: string;
	createdAt: string;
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
