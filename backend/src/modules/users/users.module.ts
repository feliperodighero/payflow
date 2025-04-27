import { Module } from '@nestjs/common';

import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { UserListener } from './user.listener';

import { CoreModule } from 'src/core/core.module';

@Module({
    imports: [
        CoreModule,
    ],
    providers: [UsersService, UserListener],
    controllers: [UsersController],
    exports: [UsersService],
})
export class UsersModule { }
