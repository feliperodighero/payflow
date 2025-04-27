import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { AuthModule } from '../auth/auth.module';
import { CoreModule } from 'src/core/core.module';

@Module({
  imports: [
    CoreModule,
  ],
  providers: [ProductsService],
  controllers: [ProductsController]
})
export class ProductsModule { }
