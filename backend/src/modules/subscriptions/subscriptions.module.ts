import { Module } from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { SubscriptionCronService } from './subscription-cron.service';
import { SubscriptionsController } from './subscriptions.controller';
import { AuthModule } from '../auth/auth.module';
import { CoreModule } from 'src/core/core.module';

@Module({
  imports: [
    CoreModule,
  ],
  providers: [
    SubscriptionsService,
    SubscriptionCronService,
  ],
  controllers: [SubscriptionsController],
  exports: [SubscriptionsService, SubscriptionCronService]
})
export class SubscriptionsModule { }
