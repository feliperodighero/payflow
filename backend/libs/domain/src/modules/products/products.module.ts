import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { CoreModule } from '@app/domain/core/core.module';
import { DatabaseModule } from '@app/infra/database/database.module';

@Module({
  imports: [
    CoreModule,
    DatabaseModule
  ],
  providers: [ProductsService],
  controllers: [ProductsController]
})
export class ProductsModule { }
