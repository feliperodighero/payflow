import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { NotificationsService } from './notifications.service';
import { NotificationsController } from './notifications.controller';
import { Notification } from 'src/database/entities/notification.entity';
import { AuthModule } from '../auth/auth.module';


@Module({
    imports: [TypeOrmModule.forFeature([Notification]), AuthModule],
    providers: [NotificationsService],
    controllers: [NotificationsController],
    exports: [NotificationsService]
})
export class NotificationsModule { }
