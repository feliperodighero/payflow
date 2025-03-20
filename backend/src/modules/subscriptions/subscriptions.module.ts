import { Module } from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { SubscriptionCronService } from './subscription-cron.service';
import { SubscriptionsController } from './subscriptions.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Subscription } from '../../database/entities/subscription.entity';
import { InvoicesModule } from '../invoices/invoices.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { AuthModule } from '../auth/auth.module';


@Module({
  imports: [
    TypeOrmModule.forFeature([Subscription]),
    AuthModule,
    InvoicesModule,
    NotificationsModule
  ],
  providers: [
    SubscriptionsService,
    SubscriptionCronService,
  ],
  controllers: [SubscriptionsController],
  exports: [SubscriptionsService, SubscriptionCronService]
})
export class SubscriptionsModule { }
