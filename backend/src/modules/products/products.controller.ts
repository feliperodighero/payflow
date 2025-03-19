import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { Product } from '../../database/entities/product.entity';
import { ProductsService } from './products.service';

export interface ProductInterface {
    name: string;
    description: string;
    price: number;
    billingCycle: string;
    organization: { [id: string]: any };
}

@Controller('products')
export class ProductsController {
    constructor(public service: ProductsService) { }

    // Criar um produto
    @Post()
    async create(@Body() product: ProductInterface): Promise<Product> {
        return this.service.create(product);
    }

    // Buscar todos os produtos
    @Get()
    async findAll(): Promise<Product[]> {
        return this.service.findAll();
    }

    // Buscar um produto por id
    @Get(':id')
    async findOne(@Param('id') id: string): Promise<Product> {
        return this.service.findOne(id);
    }

    // Atualizar um produto
    @Put(':id')
    async update(@Param('id') id: string, @Body() product: Product): Promise<Product> {
        return this.service.update(id, product);
    }

    // Deletar um produto
    @Delete(':id')
    async remove(@Param('id') id: string): Promise<void> {
        return this.service.remove(id);
    }
}
