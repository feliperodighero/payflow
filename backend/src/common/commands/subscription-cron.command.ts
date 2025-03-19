import { Command, Console } from 'nestjs-console';
import { SubscriptionCronService } from '../../modules/subscriptions/subscription-cron.service';

@Console()
export class CronCommand {
    constructor(private readonly subscriptionCronService: SubscriptionCronService) { }

    @Command({
        command: 'run:subscription-expiration',
        description: 'Testa a execução do cron de expiração de assinatura',
    })
    async run() {
        await this.subscriptionCronService.handleSubscriptionExpiration();
        console.log('Cronjob de expiração de assinatura executado manualmente');
    }
}