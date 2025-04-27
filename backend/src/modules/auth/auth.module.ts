import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AuthProvider } from './auth.provider';
import { SupabaseAuthService } from './services/supabase-auth.service';
import { LocalAuthService } from './services/local-auth.service';

import { UsersModule } from '../users/users.module';

import { JwtStrategy } from '../../shared/utils/jwt.strategy';

import { ListenersModule } from '../../listeners/listeners.module';
import { ConfigService } from '@nestjs/config';
import { CoreModule } from 'src/core/core.module';

@Module({
    imports: [
        CoreModule,
        JwtModule.registerAsync({
            inject: [ConfigService],
            useFactory: async (config: ConfigService) => ({
                secret: config.get<string>('JWT_SECRET'),
                signOptions: { expiresIn: '60m' },
            }),
            global: true,
        }),
        UsersModule,
        ListenersModule,
    ],
    controllers: [AuthController],
    providers: [
        AuthService,
        SupabaseAuthService,
        LocalAuthService,
        AuthProvider,
        JwtStrategy,
    ],
    exports: [
        AuthService,
        SupabaseAuthService,
        LocalAuthService,
        JwtModule,
        AuthProvider,
    ],
})
export class AuthModule { }
