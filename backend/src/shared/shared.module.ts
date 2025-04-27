// src/shared/shared.module.ts

import { Module } from '@nestjs/common';
import { JwtStrategy } from './utils/jwt.strategy';
import { JwtAuthGuard } from '../modules/auth/guards/JwtAuthGuard'; // exemplo
import { Public } from './decorators/public.decorator';
import { OrganizationScopeGuard } from '../modules/auth/guards/OrganizationScopeGuard';
import { PermissionGuard } from '../modules/auth/guards/PermissionGuard';
import { SupabaseAuthGuard } from '../modules/auth/guards/SupabaseAuthGuard';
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
