import { Module } from '@nestjs/common';

import { NotificationsService } from './notifications.service';
import { NotificationsController } from './notifications.controller';
import { CoreModule } from '@app/domain/core/core.module';
import { AuthModule } from '../auth/auth.module';
import { InfraModule } from '@app/infra/infra.module';

@Module({
    imports: [
        CoreModule,
        InfraModule,
        AuthModule,
    ],
    providers: [NotificationsService],
    controllers: [NotificationsController],
    exports: [NotificationsService]
})
export class NotificationsModule { }
