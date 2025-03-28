import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Action } from "../decorators/rolePermission.decorator";
import { UserRole } from "../enums/user-role.enum";

@Injectable()
export class PermissionGuard implements CanActivate {
    constructor(private reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        const action = this.reflector.get<Action>('action', context.getHandler());
        const request = context.switchToHttp().getRequest();
        const user = request.user;

        if (!user) {
            throw new UnauthorizedException('User not authenticated');
        }

        // Admin tem todas as permissões
        if (user.role === UserRole.ADMIN) {
            return true;
        }

        // User comum só pode ler
        if (user.role === UserRole.USER && action === Action.READ) {
            return true;
        }

        throw new UnauthorizedException('Insufficient permissions');
    }
}
