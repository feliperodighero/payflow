
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback } from 'passport-google-oauth2';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
    constructor(
        private configService: ConfigService,
    ) {
        super({
            clientID: configService.get<string>('GC_OAUTH_CLIENT_ID') || 'default-id',
            clientSecret: configService.get<string>('GC_OAUTH_CLIENT_SECRET') || 'default-secret',
            callbackURL: configService.get<string>('CALLBACK_URL') || 'callback-url',
            scope: ['profile', 'email'],
        });
    }

    async validate(
        _accessToken: string,
        _refreshToken: string,
        profile: any,
        done: VerifyCallback,
    ): Promise<any> {
        const { id, given_name, family_name, email } = profile;

        const user = {
            provider: 'google',
            providerId: id,
            email: email,
            first_name: given_name,
            last_name: family_name,
        };

        done(null, user);
    }
}