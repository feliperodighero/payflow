import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '@app/domain/shared/decorators/public.decorator';
import { JwtService } from '@nestjs/jwt';


@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
    constructor(
        private reflector: Reflector,
        private jwtService: JwtService,
    ) {
        super();
    }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const isPublic = this.reflector.get<boolean>(IS_PUBLIC_KEY, context.getHandler());
        if (isPublic) return true;

        const request = context.switchToHttp().getRequest();

        let token: string | undefined;

        if (request.cookies && request.cookies['access_token']) {
            token = request.cookies['access_token'];
        }
        else {
            const authHeader = request.headers.authorization;
            token = authHeader?.split(' ')?.[1];
        }

        if (!token) {
            throw new UnauthorizedException('Token not found');
        }

        try {
            const decoded = this.jwtService.verify(token);
            const user = decoded.user || {
                id: decoded.sub,
                email: decoded.email,
            };

            if (!user) {
                throw new UnauthorizedException('User not found');
            }

            request.user = user;
            request.organization = user.organization || null
            return true;
        } catch (error) {
            throw new UnauthorizedException('Invalid token');
        }
    }
}
