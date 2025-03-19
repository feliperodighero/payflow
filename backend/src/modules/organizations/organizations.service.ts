import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Organization } from '../../database/entities/organization.entity';

export interface OrganizationInterface {
    name: string;
    email: string;
    document: string;
    phone?: string;
    country: string;
}

@Injectable()
export class OrganizationsService {
    constructor(
        @InjectRepository(Organization)
        private readonly organizationRepository: Repository<Organization>,
    ) { }

    // Criar um organizatione
    async create(data: OrganizationInterface): Promise<Organization> {
        const organization = this.organizationRepository.create(data);
        organization.status = 'active';

        return this.organizationRepository.save(organization);
    }

    // Buscar todos os organizationes
    async findAll(): Promise<Organization[]> {
        return this.organizationRepository.find();
    }

    // Buscar um organizatione por id
    async findOne(id: string): Promise<Organization> {
        const organization = await this.organizationRepository.findOne({ where: { id } });
        if (!organization) {
            throw new NotFoundException(`Organization with id ${id} not found`);
        }
        return organization;
    }

    // Atualizar um organizatione
    async update(id: string, data: OrganizationInterface): Promise<Organization> {
        const organization = await this.findOne(id); // Verifica se o organizatione existe
        Object.assign(organization, data); // Atualiza as propriedades
        return this.organizationRepository.save(organization);
    }

    // Deletar um organizatione
    async remove(id: string): Promise<void> {
        const organization = await this.findOne(id); // Verifica se o organizatione existe
        await this.organizationRepository.remove(organization);
    }
}