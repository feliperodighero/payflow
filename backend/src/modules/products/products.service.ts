import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../../entities/product.entity';

@Injectable()
export class ProductsService {
    constructor(@InjectRepository(Product) private repo: Repository<Product>) { }

    findAll() {
        return this.repo.find();
    }

    findOne(id: string) {
        return this.repo.findOne({ where: { id } });
    }

    create(data: Partial<Product>) {
        return this.repo.save(data);
    }

    update(id: string, data: Partial<Product>) {
        return this.repo.update(id, data);
    }

    delete(id: string) {
        return this.repo.delete(id);
    }
}
