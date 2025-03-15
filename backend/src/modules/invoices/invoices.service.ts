import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Invoice } from '../../entities/invoice.entity';

@Injectable()
export class InvoicesService {
    constructor(@InjectRepository(Invoice) private repo: Repository<Invoice>) { }

    findAll() {
        return this.repo.find();
    }

    findOne(id: string) {
        return this.repo.findOne({ where: { id } });
    }

    create(data: Partial<Invoice>) {
        return this.repo.save(data);
    }

    update(id: string, data: Partial<Invoice>) {
        return this.repo.update(id, data);
    }

    delete(id: string) {
        return this.repo.delete(id);
    }
}
