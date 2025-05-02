import { Module } from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { SubscriptionCronService } from './subscription-cron.service';
import { SubscriptionsController } from './subscriptions.controller';
import { CoreModule } from '@app/domain/core/core.module';
import { InfraModule } from '@app/infra/infra.module';

@Module({
  imports: [
    CoreModule,
    InfraModule
  ],
  providers: [
    SubscriptionsService,
    SubscriptionCronService,
  ],
  controllers: [SubscriptionsController],
  exports: [SubscriptionsService, SubscriptionCronService]
})
export class SubscriptionsModule { }
