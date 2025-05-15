import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AuthProvider } from './auth.provider';
import { SupabaseAuthService } from './services/supabase-auth.service';
import { LocalAuthService } from './services/local-auth.service';

import { UsersModule } from '../users/users.module';

import { JwtStrategy } from '@app/domain/shared/utils/jwt.strategy';
import { GoogleStrategy } from '@app/domain/shared/utils/google.strategy';

import { ConfigService } from '@nestjs/config';
import { CoreModule } from '@app/domain/core/core.module';
import { InfraModule } from '@app/infra/infra.module';
import { GoogleOauthService } from './services/google-oauth.service';

@Module({
    imports: [
        CoreModule,
        InfraModule,
        JwtModule.registerAsync({
            inject: [ConfigService],
            useFactory: async (config: ConfigService) => ({
                secret: config.get<string>('JWT_SECRET'),
                signOptions: { expiresIn: '60m' },
            }),
            global: true,
        }),
        UsersModule,
    ],
    controllers: [AuthController],
    providers: [
        AuthService,
        AuthProvider,
        SupabaseAuthService,
        LocalAuthService,
        GoogleOauthService,
        JwtStrategy,
        GoogleStrategy
    ],
    exports: [
        AuthService,
        AuthProvider,
        SupabaseAuthService,
        LocalAuthService,
        GoogleOauthService,
        JwtModule,
    ],
})
export class AuthModule { }
