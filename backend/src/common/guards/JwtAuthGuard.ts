import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
    constructor(private reflector: Reflector) {
        super();
    }

    canActivate(context: ExecutionContext) {
        const isPublic = this.reflector.get<boolean>(IS_PUBLIC_KEY, context.getHandler());

        if (isPublic) {
            return true; // Ignora o guard de autenticação se a rota for pública
        }

        return super.canActivate(context); // Caso contrário, aplica a autenticação JWT
    }

    handleRequest(err, user) {
        if (err || !user) {
            throw err || new UnauthorizedException('Usuário não autorizado');
        }
        return user;
    }
}
