import { Invoice } from "@app/infra/database/entities/invoice.entity";

export class InvoiceCreatedEvent {
    constructor(public readonly invoice: Invoice) { }
}

export class InvoiceUpdatedEvent {
    constructor(public readonly invoice: Invoice) { }
}

export class InvoicePaidEvent {
    constructor(public readonly invoice: Invoice) { }
}
