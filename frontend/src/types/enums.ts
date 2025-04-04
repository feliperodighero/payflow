export enum UserRole {
	ADMIN = "admin",
	USER = "user",
	ACTIVE = "active",
}

export enum OrganizationStatus {
	ACTIVE = "active",
	INACTIVE = "inactive",
	SUSPENDED = "suspended",
}

export enum TaxIdType {
	CNPJ = "cnpj",
	CPF = "cpf",
	PASSPORT = "passport",
	EIN = "ein",
	VAT = "vat",
}

export enum InvoiceStatus {
	PENDING = "pending",
	PAID = "paid",
	OVERDUE = "overdue",
	CANCELED = "canceled",
}

export enum PaymentMethodType {
	BOLETO = "boleto",
	PIX = "pix",
	CARTAO = "cartão",
	CREDIT_CARD = "credit_card",
	BANK_ACCOUNT = "bank_account",
}

export enum SubscriptionStatus {
	ACTIVE = "active",
	INACTIVE = "inactive",
	CANCELED = "canceled",
	PAUSED = "paused",
}

export enum SubscriptionFrequency {
	MONTHLY = "monthly",
	YEARLY = "yearly",
	QUARTERLY = "quarterly",
}
