import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { SubscriptionsService } from './subscriptions.service';
import { InvoicesService } from '../invoices/invoices.service';
import { NotificationsService } from '../notifications/notifications.service';

export interface InvoiceInterface {
    amount: number;
    dueDate: Date;
    status: string;
    paymentMethod: string;
    gatewayReference: string;
    organization: { [id: string]: any };
    customer: { [id: string]: any };
    subscription?: { [id: string]: any };
}

@Injectable()
export class SubscriptionCronService {
    private readonly logger = new Logger(SubscriptionCronService.name);

    constructor(
        private readonly subscriptionService: SubscriptionsService,
        private readonly invoiceService: InvoicesService,
        private readonly notificationService: NotificationsService,
    ) { }

    // Roda todo dia às 2h da manhã
    @Cron(CronExpression.EVERY_DAY_AT_2AM)
    async handleSubscriptionExpiration() {
        this.logger.log('Verificando subscriptions expirando em breve...');

        const today = new Date();
        const fiveDaysFromNow = new Date();
        fiveDaysFromNow.setDate(today.getDate() + 5);

        const expiringSubscriptions = await this.subscriptionService.findExpiringSubscriptions(fiveDaysFromNow);

        for (const subscription of expiringSubscriptions) {
            // Cria invoice com vencimento 10 dias após expiresAt
            const invoiceDueDate = new Date(subscription.expiresAt);
            invoiceDueDate.setDate(invoiceDueDate.getDate() + 10);

            const invoice = await this.invoiceService.create(
                {
                    amount: subscription.product.price,
                    dueDate: invoiceDueDate,
                    status: 'pending',
                    paymentMethod: 'credit_card',
                    gatewayReference: '123456',
                    organization: subscription.organization,
                    customer: subscription.customer,
                    subscription: subscription,
                } as InvoiceInterface
            );

            this.logger.log(`Invoice criada para subscription ${subscription.id}: ${invoice.id}`);

            // Preparar evento para notificação do organizatione
            await this.notificationService.scheduleNotification({
                customer: subscription.customer,
                organization: subscription.organization,
                subscription: subscription,
                type: 'invoice_due',
                message: `Sua assinatura expira em breve. A nova fatura já foi gerada e vence em ${invoiceDueDate.toLocaleDateString()}`,
                scheduleAt: new Date(), // Notifica imediatamente
            });

            this.logger.log(`Notificação agendada para organizatione ${subscription.customer}`);
        }
    }
}