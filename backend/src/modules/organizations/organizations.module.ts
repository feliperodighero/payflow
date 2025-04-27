import { Module } from '@nestjs/common';

import { OrganizationsService } from './organizations.service';
import { OrganizationsController } from './organizations.controller';
import { UsersModule } from '../users/users.module';
import { CoreModule } from 'src/core/core.module';

@Module({
    imports: [
        CoreModule,
        UsersModule
    ],
    providers: [OrganizationsService],
    controllers: [OrganizationsController],
    exports: [OrganizationsService],
})
export class OrganizationsModule { }
