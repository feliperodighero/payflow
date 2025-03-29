import { Controller, Get, Post, Put, Delete, Param, Body, Res, UseGuards, Req } from '@nestjs/common';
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

    @RequirePermission(Action.READ)
    @Get()
    async findAll(): Promise<Organization[]> {
        return this.service.findAll();
    }

    @RequirePermission(Action.READ)
    @Get(':id')
    async findOne(@Param('id') id: string): Promise<Organization> {
        return this.service.findOne(id);
    }

    @RequirePermission(Action.UPDATE)
    @Put(':id')
    async update(@Param('id') id: string, @Body() dto: UpdateOrganizationDto): Promise<Organization> {
        return this.service.update(id, dto);
    }

    @RequirePermission(Action.DELETE)
    @Delete(':id')
    async remove(@Param('id') id: string, @Res() res: Response): Promise<Response> {
        await this.service.remove(id);
        return res.status(204).send();
    }
}
