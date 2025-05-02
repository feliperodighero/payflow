// src/shared/shared.module.ts

import { Module } from '@nestjs/common';
import { JwtStrategy } from './utils/jwt.strategy';
import { JwtAuthGuard } from '@app/domain/modules/auth/guards/JwtAuthGuard'; // exemplo
import { Public } from './decorators/public.decorator';
import { OrganizationScopeGuard } from '@app/domain/modules/auth/guards/OrganizationScopeGuard';
import { PermissionGuard } from '@app/domain/modules/auth/guards/PermissionGuard';
import { SupabaseAuthGuard } from '@app/domain/modules/auth/guards/SupabaseAuthGuard';
import { RequirePermission } from './decorators/rolePermission.decorator';

@Module({
    imports: [

    ],
    providers: [
        JwtStrategy,

        JwtAuthGuard,
        OrganizationScopeGuard,
        PermissionGuard,
        SupabaseAuthGuard,
    ],
    exports: [
        JwtStrategy,

        JwtAuthGuard,
        OrganizationScopeGuard,
        PermissionGuard,
        SupabaseAuthGuard,

        Public,
        RequirePermission
    ],
})
export class SharedModule { }
