import { Module } from '@nestjs/common';
import { CustomersService } from './customers.service';
import { CustomersController } from './customers.controller';
import { AuthModule } from '../auth/auth.module';
import { CoreModule } from '@app/domain/core/core.module';
import { DatabaseModule } from '@app/infra/database/database.module';

@Module({
  imports: [
    CoreModule,
    DatabaseModule
  ],
  controllers: [CustomersController],
  providers: [CustomersService],
  exports: [CustomersService],
})
export class CustomersModule { }