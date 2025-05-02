import { Module } from '@nestjs/common';

import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { UserListener } from './user.listener';

import { CoreModule } from '@app/domain/core/core.module';
import { InfraModule } from '@app/infra/infra.module';

@Module({
    imports: [
        CoreModule,
        InfraModule
    ],
    providers: [UsersService, UserListener],
    controllers: [UsersController],
    exports: [UsersService],
})
export class UsersModule { }
