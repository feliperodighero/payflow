import { Controller, Get, Post, Put, Delete, Param, Body, Res, HttpStatus, UseGuards, Req } from '@nestjs/common';
import { OrganizationsService } from './organizations.service';
import { CreateOrganizationDto, UpdateOrganizationDto } from './organization.dto';
import { Organization } from '../../database/entities/organization.entity';
import { Response } from 'express';
import { JwtAuthGuard } from 'src/common/guards/JwtAuthGuard';
import { SupabaseAuthGuard } from 'src/common/guards/SupabaseAuthGuard';
import { OrganizationScopeGuard } from 'src/common/guards/OrganizationScopeGuard';
import { PermissionGuard } from 'src/common/guards/PermissionGuard';
import { UsersService } from '../users/users.service';

const AuthGuard = process.env.USE_SUPABASE === 'true' ? SupabaseAuthGuard : JwtAuthGuard;

@Controller('organizations')
@UseGuards(AuthGuard, OrganizationScopeGuard, PermissionGuard)
export class OrganizationsController {
    constructor(
        private readonly service: OrganizationsService,
        private readonly usersService: UsersService
    ) { }

    @UseGuards(AuthGuard)
    @Post()
    async create(@Body() dto: CreateOrganizationDto, @Req() req): Promise<Organization> {
        dto.status = 'active';
        const organization = await this.service.create(dto);

        await this.usersService.attachUserToOrg(req.user, organization);

        return organization;
    }

    @UseGuards(AuthGuard)
    @Get()
    async findAll(): Promise<Organization[]> {
        return this.service.findAll();
    }

    @UseGuards(AuthGuard)
    @Get(':id')
    async findOne(@Param('id') id: string): Promise<Organization> {
        return this.service.findOne(id);
    }

    @UseGuards(AuthGuard)
    @Put(':id')
    async update(@Param('id') id: string, @Body() dto: UpdateOrganizationDto): Promise<Organization> {
        return this.service.update(id, dto);
    }

    @UseGuards(AuthGuard)
    @Delete(':id')
    async remove(@Param('id') id: string, @Res() res: Response): Promise<Response> {
        await this.service.remove(id);
        return res.status(204).send();
    }
}
