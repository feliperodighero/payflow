import 'dotenv/config';

import { forwardRef, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '../users/users.module';
import { ListenersModule } from 'src/listeners/listeners.module';
import { EventsModule } from 'src/events/events.module';

import { User } from '../../database/entities/user.entity';

import { AuthController } from './auth.controller';

import { AuthService } from './auth.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtStrategy } from 'src/common/utils/jwt.stategy';
import { AuthProvider } from './auth.provider';
import { SupabaseAuthService } from './services/supabase-auth.service';
import { UsersService } from '../users/users.service';
import { LocalAuthService } from './services/local-auth.service';
import { EmailService } from 'src/modules/emails/emails.service';

@Module({
    imports: [
        forwardRef(() => UsersModule),
        TypeOrmModule.forFeature([User]),
        JwtModule.registerAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => ({
                secret: configService.get<string>('JWT_SECRET'),
                signOptions: { expiresIn: '60m' },
            }),
        }),
        ListenersModule,
        EventsModule,
        ConfigModule.forRoot(),
    ],
    providers: [AuthProvider, AuthService, EmailService, UsersService, SupabaseAuthService, ConfigService, JwtStrategy, LocalAuthService],
    controllers: [AuthController],
    exports: [AuthProvider, AuthService, JwtModule, UsersModule, SupabaseAuthService, LocalAuthService],
})
export class AuthModule { }
