import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { InvoiceCreatedEvent } from 'src/events/invoice.events';
import { NotificationsService } from 'src/modules/notifications/notifications.service';
import { InvoiceCreatedBy } from 'src/shared/enums/invoice-created-by.enum';
import { Notification } from 'src/core/database/entities/notification.entity';
import { NotificationsPublisherService } from 'src/infraestructure/rabbitmq/notifications-publisher.service';

@Injectable()
export class InvoiceListener {
    constructor(
        private readonly notificationService: NotificationsService,
        private readonly notificationsPublisher: NotificationsPublisherService
    ) { }

    @OnEvent('invoice.created', { async: true })
    async handleInvoiceCreatedEvent(event: InvoiceCreatedEvent) {
        const { invoice } = event;

        console.log('Criando notificação para a organização');

        let orgNotification: Notification | null = null;
        if (invoice.createdBy === InvoiceCreatedBy.GATEWAY) {
            orgNotification = await this.notificationService.create({
                organization: invoice.organization,
                customer: invoice.customer,
                subscription: invoice.subscription,
                message: JSON.stringify(invoice),
                type: 'invoice_created',
                scheduleAt: new Date(),
                status: 'pending',
                channel: 'webhook',
            });

            this.notificationsPublisher.publishInvoiceCreated({
                notificationId: orgNotification.id,
            });
        }

        const customerNotification = await this.notificationService.create({
            organization: invoice.organization,
            customer: invoice.customer,
            subscription: invoice.subscription,
            message: `Uma nova fatura foi criada.`,
            type: 'invoice_created',
            scheduleAt: new Date(),
            status: 'pending',
            channel: 'email',
        });

        this.notificationsPublisher.publishInvoiceCreated({
            notificationId: customerNotification.id,
        });
    }

}
