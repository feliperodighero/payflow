import { Module } from '@nestjs/common';

import { UsersService } from './users.service';
import { UsersController } from './users.controller';

import { ListenersModule } from 'src/listeners/listeners.module';
import { CoreModule } from 'src/core/core.module';

@Module({
    imports: [
        CoreModule,
        ListenersModule,
    ],
    providers: [UsersService],
    controllers: [UsersController],
    exports: [UsersService],
})
export class UsersModule { }
