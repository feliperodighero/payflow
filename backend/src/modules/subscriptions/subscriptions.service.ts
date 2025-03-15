import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Subscription } from '../../entities/subscription.entity';

@Injectable()
export class SubscriptionsService {
    constructor(@InjectRepository(Subscription) private repo: Repository<Subscription>) { }

    findAll() {
        return this.repo.find();
    }

    findOne(id: string) {
        return this.repo.findOne({ where: { id } });
    }

    create(data: Partial<Subscription>) {
        return this.repo.save(data);
    }

    update(id: string, data: Partial<Subscription>) {
        return this.repo.update(id, data);
    }

    delete(id: string) {
        return this.repo.delete(id);
    }
}
