import { Controller } from '@nestjs/common';
import { Subscription } from '../../entities/subscription.entity';
import { SubscriptionsService } from './subscriptions.service';

@Controller('subscriptions')
export class SubscriptionsController {
    constructor(public service: SubscriptionsService) { }
}
