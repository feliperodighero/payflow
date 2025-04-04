import {
	UserRole,
	OrganizationStatus,
	TaxIdType,
	InvoiceStatus,
	PaymentMethodType,
	SubscriptionStatus,
	SubscriptionFrequency,
} from "./enums";

// Tipos utilitários para relacionamentos
export type EntityId = { id: string };

export type WithTimestamps = {
	created_at: Date;
	updated_at: Date;
};

export type WithOrganization = {
	organization: EntityId;
};

export type WithCustomer = {
	customer: EntityId;
};

export type WithSubscription = {
	subscription?: EntityId;
};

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

export interface Customer extends WithTimestamps, WithOrganization {
	id: string;
	name: string;
	email: string;
	phone?: string;
	country: string;
	taxIdType: TaxIdType;
	taxId: string;
	subscriptions?: Subscription[];
	invoices?: Invoice[];
}

export interface Notification {
	id: string;
	organization: { id: string };
	customer: { id: string };
	subscription?: { id: string };
	message: string;
	type: string;
	scheduleAt: string;
	sentAt: string;
	createdAt: string;
	updatedAt: string;
}

export interface Invoice
	extends WithTimestamps,
		WithOrganization,
		WithCustomer,
		WithSubscription {
	id: string;
	amount: number;
	dueDate: Date;
	status: InvoiceStatus;
	paymentMethod: PaymentMethodType;
	gatewayReference?: string;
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

export interface Subscription
	extends WithTimestamps,
		WithOrganization,
		WithCustomer {
	id: string;
	name: string;
	status: SubscriptionStatus;
	price: number;
	frequency: SubscriptionFrequency;
	nextBillingDate: Date;
	invoices?: Invoice[];
}

export interface User extends WithTimestamps {
	id: string;
	email: string;
	password?: string;
	first_name: string;
	last_name: string;
	is_verified: boolean;
	role: UserRole;
	organization?: Organization;
}

export interface Organization extends WithTimestamps {
	id: string;
	name: string;
	email: string;
	phone: string;
	taxIdType: TaxIdType;
	taxId: string;
	country: string;
	status: OrganizationStatus;
	customers?: Customer[];
	products?: Product[];
	subscriptions?: Subscription[];
	invoices?: Invoice[];
}

export interface Product {
	id: string;
	name: string;
	description: string;
	price: number;
	gateway: string;
	currency: string;
	paymentMethod: string;
	billingCycle: string;
	createdAt: string;
	updatedAt: string;
	organization: Organization;
	subscription: Organization[];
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
