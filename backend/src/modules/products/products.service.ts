import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../../core/database/entities/product.entity';
import { CreateProductDto } from './products.dto';

@Injectable()
export class ProductsService {
    constructor(
        @InjectRepository(Product)
        private readonly productRepository: Repository<Product>,
    ) { }

    // Criar um produto
    async create(data: CreateProductDto, organizationId: string): Promise<Product> {
        const newProduct = { ...data, organization: { id: organizationId } };
        const product = this.productRepository.create(newProduct);
        return this.productRepository.save(product);
    }

    // Buscar todos os produtos
    async findAll(organizationId: string): Promise<Product[]> {
        return this.productRepository.find({
            where: { organization: { id: organizationId } },
            relations: ['organization'],
            select: {
                organization: {
                    id: true
                }
            }
        });
    }

    // Buscar um produto por id
    async findOne(id: string, organizationId?: string): Promise<Product> {
        const product = await this.productRepository.findOne({
            where: { id, organization: { id: organizationId } },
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
    async update(id: string, data: CreateProductDto, organizationId: string): Promise<Product> {
        const product = await this.findOne(id, organizationId);
        Object.assign(product, data);
        return this.productRepository.save(product);
    }

    // Deletar um produto
    async remove(id: string, organizationId: string): Promise<void> {
        const product = await this.findOne(id, organizationId);
        await this.productRepository.remove(product);
    }
}
