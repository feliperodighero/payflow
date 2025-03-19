import { Controller, Get, Post, Put, Delete, Param, Body, Res } from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto, UpdateProductDto } from './products.dto';
import { Product } from '../../database/entities/product.entity';
import { Response } from 'express';

@Controller('products')
export class ProductsController {
    constructor(private readonly service: ProductsService) { }

    @Post()
    async create(@Body() dto: CreateProductDto): Promise<Product> {
        return this.service.create(dto);
    }

    @Get()
    async findAll(): Promise<Product[]> {
        return this.service.findAll();
    }

    @Get(':id')
    async findOne(@Param('id') id: string): Promise<Product> {
        return this.service.findOne(id);
    }

    @Put(':id')
    async update(@Param('id') id: string, @Body() dto: UpdateProductDto): Promise<Product> {
        return this.service.update(id, dto);
    }

    @Delete(':id')
    async remove(@Param('id') id: string, @Res() res: Response): Promise<Response> {
        await this.service.remove(id);
        return res.status(204).send();
    }
}