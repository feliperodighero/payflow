import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { NotificationsService } from '@app/domain/modules/notifications/notifications.service';

@Controller()
export class InvoiceCreatedListener {

    private readonly logger = new Logger(InvoiceCreatedListener.name);

    constructor(
        private readonly notificationService: NotificationsService,
    ) { }

    @EventPattern('invoice.created')
    async handleInvoiceCreated(@Payload() data: any) {
        this.logger.log('[Consumer] invoice.created received: ' + data.notificationId);

        const notification = await this.notificationService.findOne(data.notificationId);

    }
}
