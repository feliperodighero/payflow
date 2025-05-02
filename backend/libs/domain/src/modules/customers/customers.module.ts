import { Module } from '@nestjs/common';
import { CustomersService } from './customers.service';
import { CustomersController } from './customers.controller';
import { CoreModule } from '@app/domain/core/core.module';
import { InfraModule } from '@app/infra/infra.module';

@Module({
  imports: [
    CoreModule,
    InfraModule
  ],
  controllers: [CustomersController],
  providers: [CustomersService],
  exports: [CustomersService],
})
export class CustomersModule { }