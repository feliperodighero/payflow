import { Module } from '@nestjs/common';

import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { UserListener } from './user.listener';

import { CoreModule } from '@app/domain/core/core.module';
import { DatabaseModule } from '@app/infra/database/database.module';

@Module({
    imports: [
        CoreModule,
        DatabaseModule
    ],
    providers: [UsersService, UserListener],
    controllers: [UsersController],
    exports: [UsersService],
})
export class UsersModule { }
