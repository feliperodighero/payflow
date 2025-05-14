import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { InvoiceCreatedEvent, InvoicePaidEvent, InvoiceUpdatedEvent } from '../../events/invoice.events';
import { NotificationsService } from '@app/domain/modules/notifications/notifications.service';
import { InvoiceCreatedBy } from '@app/domain/shared/enums/invoice-created-by.enum';
import { Notification } from '@app/infra/database/entities/notification.entity';
import { NotificationsPublisherService } from '@app/infra/rabbitmq/notifications-publisher.service';

@Injectable()
export class InvoiceListener {
    constructor(
        private readonly notificationService: NotificationsService,
        private readonly notificationsPublisher: NotificationsPublisherService
    ) { }

    @OnEvent('invoice.created', { async: true })
    async handleInvoiceCreatedEvent(event: InvoiceCreatedEvent) {
        const { invoice } = event;

        console.log('Criando notificação de invoice.created');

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

    @OnEvent('invoice.updated', { async: true })
    async handleInvoiceUpdatedEvent(event: InvoiceUpdatedEvent) {
        const { invoice } = event;

        console.log('Criando notificação de invoice.updated');

        let orgNotification = await this.notificationService.create({
            organization: invoice.organization,
            customer: invoice.customer,
            subscription: invoice.subscription,
            message: `Uma fatura foi atualizada.`,
            type: 'invoice_updated',
            scheduleAt: new Date(),
            status: 'pending',
            channel: 'webhook',
        });

        this.notificationsPublisher.publishInvoiceUpdated({
            notificationId: orgNotification.id,
        });

        const customerNotification = await this.notificationService.create({
            organization: invoice.organization,
            customer: invoice.customer,
            subscription: invoice.subscription,
            message: `Uma fatura foi atualizada.`,
            type: 'invoice_updated',
            scheduleAt: new Date(),
            status: 'pending',
            channel: 'email',
        });

        this.notificationsPublisher.publishInvoiceUpdated({
            notificationId: customerNotification.id,
        });
    }

    @OnEvent('invoice.paid', { async: true })
    async handleInvoicePaidEvent(event: InvoicePaidEvent) {
        const { invoice } = event;

        console.log('Criando notificação de invoice.paid');

        let orgNotification = await this.notificationService.create({
            organization: invoice.organization,
            customer: invoice.customer,
            subscription: invoice.subscription,
            message: `Uma fatura foi atualizada.`,
            type: 'invoice_paid',
            scheduleAt: new Date(),
            status: 'pending',
            channel: 'webhook',
        });

        this.notificationsPublisher.publishInvoicePaid({
            notificationId: orgNotification.id,
        });

        const customerNotification = await this.notificationService.create({
            organization: invoice.organization,
            customer: invoice.customer,
            subscription: invoice.subscription,
            message: `O pagamento da fatura foi realizado!`,
            type: 'invoice_paid',
            scheduleAt: new Date(),
            status: 'pending',
            channel: 'email',
        });

        this.notificationsPublisher.publishInvoicePaid({
            notificationId: customerNotification.id,
        });
    }

    @OnEvent('invoice.canceled', { async: true })
    async handleInvoiceCanceledEvent(event: InvoicePaidEvent) {
        const { invoice } = event;

        console.log('Criando notificação de invoice.canceled');

        let orgNotification = await this.notificationService.create({
            organization: invoice.organization,
            customer: invoice.customer,
            subscription: invoice.subscription,
            message: `Uma fatura foi cancelada.`,
            type: 'invoice_canceled',
            scheduleAt: new Date(),
            status: 'pending',
            channel: 'webhook',
        });

        this.notificationsPublisher.publishInvoiceCanceled({
            notificationId: orgNotification.id,
        });

        const customerNotification = await this.notificationService.create({
            organization: invoice.organization,
            customer: invoice.customer,
            subscription: invoice.subscription,
            message: `O pagamento da fatura foi realizado!`,
            type: 'invoice_canceled',
            scheduleAt: new Date(),
            status: 'pending',
            channel: 'email',
        });

        this.notificationsPublisher.publishInvoiceCanceled({
            notificationId: customerNotification.id,
        });
    }

}
