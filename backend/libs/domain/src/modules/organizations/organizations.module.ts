import { Module } from '@nestjs/common';

import { OrganizationsService } from './organizations.service';
import { OrganizationsController } from './organizations.controller';
import { UsersModule } from '../users/users.module';
import { CoreModule } from '@app/domain/core/core.module';
import { InfraModule } from '@app/infra/infra.module';

@Module({
    imports: [
        CoreModule,
        InfraModule,
        UsersModule
    ],
    providers: [OrganizationsService],
    controllers: [OrganizationsController],
    exports: [OrganizationsService],
})
export class OrganizationsModule { }
