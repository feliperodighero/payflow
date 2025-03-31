import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../../database/entities/user.entity';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { Organization } from 'src/database/entities/organization.entity';
import { EventsModule } from 'src/events/events.module';
import { AuthModule } from '../auth/auth.module';
import { EmailService } from 'src/modules/emails/emails.service';
import { ListenersModule } from 'src/listeners/listeners.module';
import { ConfigModule } from '@nestjs/config';


@Module({
    imports: [
        forwardRef(() => AuthModule),
        TypeOrmModule.forFeature([User, Organization]),
        EventsModule,
        ListenersModule,
        ConfigModule.forRoot(),
    ],
    providers: [UsersService, EmailService],
    controllers: [UsersController],
    exports: [UsersService, TypeOrmModule],
})
export class UsersModule { }
