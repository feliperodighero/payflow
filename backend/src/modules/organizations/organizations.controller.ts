import { Controller, Get, Post, Put, Delete, Param, Body, Res, HttpStatus, UseGuards } from '@nestjs/common';
import { OrganizationsService } from './organizations.service';
import { CreateOrganizationDto, UpdateOrganizationDto } from './organization.dto';
import { Organization } from '../../database/entities/organization.entity';
import { Response } from 'express';
import { JwtAuthGuard } from 'src/common/guards/JwtAuthGuard';
import { SupabaseAuthGuard } from 'src/common/guards/SupabaseAuthGuard';

const AuthGuard = process.env.USE_SUPABASE === 'true' ? SupabaseAuthGuard : JwtAuthGuard;

@Controller('organizations')
export class OrganizationsController {
    constructor(private readonly service: OrganizationsService) { }

    @UseGuards(AuthGuard)
    @Post()
    async create(@Body() dto: CreateOrganizationDto): Promise<Organization> {
        dto.status = 'active';
        return this.service.create(dto);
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
