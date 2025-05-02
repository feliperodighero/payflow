import { Invoice } from "@app/infra/database/entities/invoice.entity";

export class InvoiceCreatedEvent {
    constructor(public readonly invoice: Invoice) { }
}
