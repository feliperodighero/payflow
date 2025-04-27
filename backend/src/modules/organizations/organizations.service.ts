import { HttpException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Organization } from '../../core/database/entities/organization.entity';
import { CreateOrganizationDto, UpdateOrganizationDto } from './organization.dto';


@Injectable()
export class OrganizationsService {
    constructor(
        @InjectRepository(Organization)
        private readonly organizationRepository: Repository<Organization>,
    ) { }

    // Criar um organizatione
    async create(data: CreateOrganizationDto): Promise<Organization> {
        const existingOrganization = await this.organizationRepository.findOne({
            where: [
                { email: data.email },
                { taxId: data.taxId, taxIdType: data.taxIdType }
            ]
        });

        if (existingOrganization) {
            throw new HttpException(`Email or tax id already in use`, 400);
        }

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
    async update(id: string, data: UpdateOrganizationDto): Promise<Organization> {
        const existingOrganization = await this.organizationRepository.findOne({
            where: [
                { email: data.email },
                { taxId: data.taxId, taxIdType: data.taxIdType }
            ]
        });

        if (existingOrganization && existingOrganization.id !== id) {
            throw new HttpException(`Email or tax id already in use`, 400);
        }

        const organization = await this.findOne(id);
        Object.assign(organization, data);
        return this.organizationRepository.save(organization);
    }

    // Deletar um organizatione
    async remove(id: string): Promise<void> {
        const organization = await this.findOne(id);
        await this.organizationRepository.remove(organization);
    }
}