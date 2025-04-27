import { Invoice } from "src/core/database/entities/invoice.entity";

export class InvoiceCreatedEvent {
    constructor(public readonly invoice: Invoice) { }
}
