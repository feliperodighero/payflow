import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../../database/entities/product.entity';
import { CreateProductDto } from './products.dto';

@Injectable()
export class ProductsService {
    constructor(
        @InjectRepository(Product)
        private readonly productRepository: Repository<Product>,
    ) { }

    // Criar um produto
    async create(data: CreateProductDto): Promise<Product> {
        const product = this.productRepository.create(data);
        return this.productRepository.save(product);
    }

    // Buscar todos os produtos
    async findAll(): Promise<Product[]> {
        return this.productRepository.find({
            relations: ['organization'],
            select: {
                organization: {
                    id: true
                }
            }
        });
    }

    // Buscar um produto por id
    async findOne(id: string): Promise<Product> {
        const product = await this.productRepository.findOne({
            where: { id },
            relations: ['organization'],
            select: {
                organization: {
                    id: true
                }
            }
        });
        if (!product) {
            throw new NotFoundException(`Product with id ${id} not found`);
        }
        return product;
    }

    // Atualizar um produto
    async update(id: string, data: CreateProductDto): Promise<Product> {
        const product = await this.findOne(id);
        Object.assign(product, data);
        return this.productRepository.save(product);
    }

    // Deletar um produto
    async remove(id: string): Promise<void> {
        const product = await this.findOne(id);
        await this.productRepository.remove(product);
    }
}
