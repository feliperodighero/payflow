import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { CoreModule } from '@app/domain/core/core.module';
import { InfraModule } from '@app/infra/infra.module';

@Module({
  imports: [
    CoreModule,
    InfraModule
  ],
  providers: [ProductsService],
  controllers: [ProductsController],
  exports: [ProductsService]
})
export class ProductsModule { }
