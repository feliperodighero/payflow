import { Module } from '@nestjs/common';

import { NotificationsService } from './notifications.service';
import { NotificationsController } from './notifications.controller';
import { CoreModule } from '@app/domain/core/core.module';
import { AuthModule } from '../auth/auth.module';
import { DatabaseModule } from '@app/infra/database/database.module';

@Module({
    imports: [
        CoreModule,
        DatabaseModule,
        AuthModule,
    ],
    providers: [NotificationsService],
    controllers: [NotificationsController],
    exports: [NotificationsService]
})
export class NotificationsModule { }
