import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { Organization } from '../../database/entities/organization.entity';
import { OrganizationsService } from './organizations.service';

export interface OrganizationInterface {
    name: string;
    email: string;
    document: string;
    phone?: string;
    country: string;
}

@Controller('organizations')
export class OrganizationsController {
    constructor(public service: OrganizationsService) { }

    // Criar um organizatione
    @Post()
    async create(@Body() organization: OrganizationInterface): Promise<Organization> {
        return this.service.create(organization);
    }

    // Buscar todos os organizationes
    @Get()
    async findAll(): Promise<Organization[]> {
        return this.service.findAll();
    }

    // Buscar um organizatione por id
    @Get(':id')
    async findOne(@Param('id') id: string): Promise<Organization> {
        return this.service.findOne(id);
    }

    // Atualizar um organizatione
    @Put(':id')
    async update(@Param('id') id: string, @Body() organization: OrganizationInterface): Promise<Organization> {
        return this.service.update(id, organization);
    }

    // Deletar um organizatione
    @Delete(':id')
    async remove(@Param('id') id: string): Promise<void> {
        return this.service.remove(id);
    }
}