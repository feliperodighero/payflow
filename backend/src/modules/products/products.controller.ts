import { Controller } from '@nestjs/common';
import { Product } from '../../entities/product.entity';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
    constructor(public service: ProductsService) { }
}
