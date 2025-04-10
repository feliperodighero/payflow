import { Controller, Get, Post, Put, Delete, Param, Body, Res, UseGuards, Req, Query } from '@nestjs/common';
import { OrganizationsService } from './organizations.service';
import { CreateOrganizationDto, UpdateOrganizationDto } from './organization.dto';
import { Organization } from '../../database/entities/organization.entity';
import { Response } from 'express';
import { JwtAuthGuard } from 'src/common/guards/JwtAuthGuard';
import { SupabaseAuthGuard } from 'src/common/guards/SupabaseAuthGuard';
import { OrganizationScopeGuard } from 'src/common/guards/OrganizationScopeGuard';
import { PermissionGuard } from 'src/common/guards/PermissionGuard';
import { UsersService } from '../users/users.service';
import { Action, RequirePermission } from 'src/common/decorators/rolePermission.decorator';
import { JwtService } from '@nestjs/jwt';
import Redis from 'ioredis';

const AuthGuard = process.env.USE_SUPABASE === 'true' ? SupabaseAuthGuard : JwtAuthGuard;

@Controller('organizations')
@UseGuards(AuthGuard, OrganizationScopeGuard, PermissionGuard)
export class OrganizationsController {
    private redisClient: Redis;

    constructor(
        private readonly service: OrganizationsService,
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService
    ) {
        this.redisClient = new Redis({
            host: process.env.REDIS_HOST || '127.0.0.1',
            port: Number(process.env.REDIS_PORT) || 6379,
        });
    }

    @RequirePermission(Action.CREATE)
    @Post()
    async create(@Body() dto: CreateOrganizationDto, @Req() req): Promise<{ organization: Organization, accessToken: string }> {
        dto.status = 'active';
        const organization = await this.service.create(dto);

        await this.usersService.attachUserToOrg(req.user.id, organization.id);

        const payload = {
            sub: req.user.id,
            email: req.user.email,
            organizationId: organization.id,
            role: req.user.role
        };

        console.log(payload);

        const accessToken = this.jwtService.sign(payload);

        await this.redisClient.set(`auth:token:${req.user.id}`, accessToken, 'EX', 3600);

        return {
            organization,
            accessToken
        };
    }

    @RequirePermission(Action.NONE)
    @Post('join')
    async join(@Req() req, @Body() body: { token: string }): Promise<{ message: string }> {
        const { token } = body;
        return this.usersService.joinOrganization(req.user.id, token);
    }

    @RequirePermission(Action.NONE)
    @Post('leave')
    async leave(@Req() req): Promise<{ message: string }> {
        await this.usersService.dettachUserFromOrg(req.user.id, req.user.organizationId);
        return { message: 'You have left the organization' };
    }

    @RequirePermission(Action.READ)
    @Get(':id')
    async findOne(@Req() req): Promise<Organization> {
        return this.service.findOne(req.user.organizationId);
    }

    @RequirePermission(Action.UPDATE)
    @Put(':id')
    async update(@Req() req, @Body() dto: UpdateOrganizationDto): Promise<Organization> {
        return this.service.update(req.user.organizationId, dto);
    }

    @RequirePermission(Action.DELETE)
    @Delete(':id')
    async remove(@Req() req, @Res() res: Response): Promise<Response> {
        await this.service.remove(req.user.organizationId);
        return res.status(204).send();
    }
}
