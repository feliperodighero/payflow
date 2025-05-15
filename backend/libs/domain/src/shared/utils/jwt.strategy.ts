import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '@app/domain/modules/users/users.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(
        private configService: ConfigService,
        private userService: UsersService,
    ) {
        const extractJwtFromCookie = (req) => {
            let token = null;
            if (req && req.cookies) {
                token = req.cookies['access_token'];
            }
            return token || ExtractJwt.fromAuthHeaderAsBearerToken()(req);
        };

        super({
            ignoreExpiration: false,
            secretOrKey: configService.get<string>('JWT_SECRET') || 'default-secret',
            jwtFromRequest: extractJwtFromCookie,
        });
    }

    async validate(payload: any) {
        const user = await this.userService.findOne(payload.sub);

        if (!user) {
            throw new UnauthorizedException('Please log in to continue');
        }

        return {
            id: payload.sub,
            email: payload.email,
            organization: user.organization || null,
        };
    }
}
