import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { NotificationsService } from '@app/domain/modules/notifications/notifications.service';
import { CustomersService } from '@app/domain/modules/customers/customers.service';
import { EmailService } from '@app/infra/emails/emails.service';

@Controller()
export class InvoiceCreatedListener {

    private readonly logger = new Logger(InvoiceCreatedListener.name);

    constructor(
        private readonly notificationService: NotificationsService,
        private readonly customerService: CustomersService,
        private readonly emailService: EmailService,
    ) { }

    @EventPattern('invoice.created')
    async handleInvoiceCreated(@Payload() data: any) {
        this.logger.log('[Consumer] invoice.created received: ' + data.notificationId);

        const notification = await this.notificationService.findOne(data.notificationId);
        if (!notification) {
            this.logger.error('Notification not found');
            return;
        }

        const customer = await this.customerService.findOne(notification.customer.id);
        if (!customer) {
            this.logger.error('Customer not found');
            return;
        }

        await this.emailService.sendEmail(customer.email, 'Nova fatura', "Sua fatura está pronta!");

    }
}
