import { PaymentMethod } from "../types";

// Dados mockados para métodos de pagamento
export const mockPaymentMethods: PaymentMethod[] = [
	{
		id: "pm-001",
		clientId: "1",
		type: "credit_card",
		brand: "Visa",
		lastFour: "4242",
		holderName: "Pikachu Ketchum",
		expiryDate: "12/25",
		isDefault: true,
		createdAt: "2023-05-15T10:30:00Z",
	},
	{
		id: "pm-002",
		clientId: "1",
		type: "pix",
		isDefault: false,
		createdAt: "2023-06-10T14:25:00Z",
	},
	{
		id: "pm-003",
		clientId: "2",
		type: "credit_card",
		brand: "Mastercard",
		lastFour: "8765",
		holderName: "Bulbasaur Oak",
		expiryDate: "09/24",
		isDefault: true,
		createdAt: "2023-04-22T09:15:00Z",
	},
	{
		id: "pm-004",
		clientId: "3",
		type: "boleto",
		isDefault: true,
		createdAt: "2023-03-18T16:40:00Z",
	},
	{
		id: "pm-005",
		clientId: "4",
		type: "credit_card",
		brand: "American Express",
		lastFour: "3789",
		holderName: "Squirtle Aqua",
		expiryDate: "10/26",
		isDefault: true,
		createdAt: "2023-02-05T11:30:00Z",
	},
	{
		id: "pm-006",
		clientId: "5",
		type: "pix",
		isDefault: true,
		createdAt: "2023-01-15T08:20:00Z",
	},
];
