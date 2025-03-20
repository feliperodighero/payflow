import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { OrganizationsService } from './organizations.service';
import { OrganizationsController } from './organizations.controller';
import { Organization } from '../../database/entities/organization.entity';
import { AuthModule } from '../auth/auth.module';


@Module({
    imports: [TypeOrmModule.forFeature([Organization]), AuthModule],
    providers: [OrganizationsService],
    controllers: [OrganizationsController]
})
export class OrganizationsModule { }
