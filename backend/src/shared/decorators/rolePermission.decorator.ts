import { SetMetadata } from "@nestjs/common";

export enum Action {
    READ = 'read',
    CREATE = 'create',
    UPDATE = 'update',
    DELETE = 'delete',
    MANAGE = 'manage',
    NONE = 'none'
}

export const RequirePermission = (action: Action) => {
    return SetMetadata('action', action);
};