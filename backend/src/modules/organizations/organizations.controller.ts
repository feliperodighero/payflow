import { Controller, Get, Post, Put, Delete, Param, Body, Res, HttpStatus } from '@nestjs/common';
import { OrganizationsService } from './organizations.service';
import { CreateOrganizationDto, UpdateOrganizationDto } from './organization.dto';
import { Organization } from '../../database/entities/organization.entity';
import { Response } from 'express';

@Controller('organizations')
export class OrganizationsController {
    constructor(private readonly service: OrganizationsService) { }

    @Post()
    async create(@Body() dto: CreateOrganizationDto): Promise<Organization> {
        dto.status = 'active';
        return this.service.create(dto);
    }

    @Get()
    async findAll(): Promise<Organization[]> {
        return this.service.findAll();
    }

    @Get(':id')
    async findOne(@Param('id') id: string): Promise<Organization> {
        return this.service.findOne(id);
    }

    @Put(':id')
    async update(@Param('id') id: string, @Body() dto: UpdateOrganizationDto): Promise<Organization> {
        return this.service.update(id, dto);
    }

    @Delete(':id')
    async remove(@Param('id') id: string, @Res() res: Response): Promise<Response> {
        await this.service.remove(id);
        return res.status(204).send();
    }
}
