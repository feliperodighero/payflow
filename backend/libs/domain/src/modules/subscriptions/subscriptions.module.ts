import { Module } from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { SubscriptionCronService } from './subscription-cron.service';
import { SubscriptionsController } from './subscriptions.controller';
import { CoreModule } from '@app/domain/core/core.module';
import { DatabaseModule } from '@app/infra/database/database.module';

@Module({
  imports: [
    CoreModule,
    DatabaseModule
  ],
  providers: [
    SubscriptionsService,
    SubscriptionCronService,
  ],
  controllers: [SubscriptionsController],
  exports: [SubscriptionsService, SubscriptionCronService]
})
export class SubscriptionsModule { }
