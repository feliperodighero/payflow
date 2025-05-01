import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Action } from "@app/domain/shared/decorators/rolePermission.decorator";
import { UserRole } from "@app/domain/shared/enums/user-role.enum";
import { IS_PUBLIC_KEY } from "@app/domain/shared/decorators/public.decorator";

@Injectable()
export class PermissionGuard implements CanActivate {
    constructor(private reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        const isPublic = this.reflector.get<boolean>(IS_PUBLIC_KEY, context.getHandler());
        if (isPublic) return true;

        const action = this.reflector.get<Action>('action', context.getHandler());
        const request = context.switchToHttp().getRequest();
        const user = request.user;

        if (!user) {
            throw new UnauthorizedException('User not authenticated');
        }

        // Admin tem todas as permissões
        if (user.role === UserRole.ADMIN || action === Action.NONE) {
            return true;
        }

        // User comum só pode ler ou modificar a si mesmo
        if (user.role === UserRole.USER && (action === Action.READ || action === Action.UPDATE && user.id === request.params.id)) {
            return true;
        }

        throw new UnauthorizedException('Insufficient permissions');
    }
}
