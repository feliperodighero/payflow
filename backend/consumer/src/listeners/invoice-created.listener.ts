import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';

@Controller()
export class InvoiceCreatedListener {

    private readonly logger = new Logger(InvoiceCreatedListener.name);

    @EventPattern('invoice.created')
    async handleInvoiceCreated(@Payload() data: any) {
        this.logger.log('[Consumer] invoice.created recebido:', data);

    }
}
