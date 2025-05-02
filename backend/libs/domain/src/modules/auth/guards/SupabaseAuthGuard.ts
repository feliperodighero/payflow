import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '@app/domain/shared/decorators/public.decorator';
import { SupabaseAuthService } from '../services/supabase-auth.service';

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
    constructor(
        private readonly reflector: Reflector,
        private readonly supabaseAuthService: SupabaseAuthService,
    ) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const isPublic = this.reflector.get<boolean>(IS_PUBLIC_KEY, context.getHandler());
        if (isPublic) return true;

        const request = context.switchToHttp().getRequest();
        const authHeader = request.headers['authorization'];

        if (!authHeader) {
            throw new UnauthorizedException('Missing authorization token');
        }

        const token = authHeader.split(' ')[1];
        if (!token) {
            throw new UnauthorizedException('Invalid authorization token');
        }

        try {
            const user = await this.supabaseAuthService.validateToken(token);
            if (!user) {
                throw new UnauthorizedException('Invalid Supabase token');
            }

            request.user = user; // Attach the user to the request object
            return true;
        } catch (error) {
            throw new UnauthorizedException('Error during Supabase token validation');
        }
    }
}
