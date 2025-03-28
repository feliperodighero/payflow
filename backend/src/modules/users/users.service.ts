import { HttpException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../database/entities/user.entity';
import { CreateUserDto, UpdateUserDto } from './users.dto';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import Redis from 'ioredis';
import { Organization } from 'src/database/entities/organization.entity';

@Injectable()
export class UsersService {
    private redisClient: Redis;

    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
        @InjectRepository(Organization)
        private readonly organizationRepository: Repository<Organization>,
    ) {
        this.redisClient = new Redis({
            host: process.env.REDIS_HOST || '127.0.0.1',
            port: Number(process.env.REDIS_PORT) || 6379,
        });
    }

    async create(data: CreateUserDto): Promise<User> {
        const existingUser = await this.userRepository.findOne({ where: { email: data.email } });

        if (existingUser) {
            throw new HttpException('Email already registered', 400);
        }

        const hashedPassword = await bcrypt.hash(data.password, 10);
        const user = this.userRepository.create({ ...data, password: hashedPassword });

        await this.userRepository.save(user);

        const token = uuidv4();
        await this.redisClient.set(`confirmation:${user.email}`, token, 'EX', 60 * 60 * 24); // Expira em 24h

        // this.eventEmitter.emit('user.emailConfirmation', { email: user.email, token });

        return user;
    }

    async inviteUser(email: string, organizationId: string) {
        const organization = await this.organizationRepository.findOne({ where: { id: organizationId } });

        if (!organization) {
            throw new NotFoundException('Organization not found');
        }

        const user = this.userRepository.create({
            email,
            is_verified: false,
            role: 'user',
            organization,
        });

        await this.userRepository.save(user);

        // Criar token de convite
        const token = uuidv4();
        const tokenHash = await bcrypt.hash(token, 10);
        await this.redisClient.set(`invite:${email}`, tokenHash, 'EX', 60 * 60 * 24);

        // Enviar e-mail com link de convite
        // this.eventEmitter.emit('user.invite', { email, token });

        return { message: 'Convite enviado' };
    }


    async findAll(): Promise<User[]> {
        return this.userRepository.find();
    }

    async findOne(id: string): Promise<User> {
        const user = await this.userRepository.findOne({ where: { id } });
        if (!user) {
            throw new NotFoundException(`User with id ${id} not found`);
        }
        return user;
    }

    async findByOrg(organizationId: string): Promise<User[]> {
        return this.userRepository.find({ where: { organization: { id: organizationId } } });
    }

    async findByEmail(email: string): Promise<User> {
        const user = await this.userRepository.findOne({ where: { email } });
        if (!user) {
            throw new NotFoundException(`User with email ${email} not found`);
        }
        return user;
    }

    async update(id: string, data: UpdateUserDto): Promise<User> {
        const user = await this.findOne(id);
        Object.assign(user, data);
        return this.userRepository.save(user);
    }

    async attachUserToOrg(user: User, organization: Organization): Promise<User> {
        const existingUser = await this.findOne(user.id);
        existingUser.organization = organization;
        return this.userRepository.save(existingUser);
    }

    async setAsVerified(id: string): Promise<User> {
        const user = await this.findOne(id);
        user.is_verified = true;
        return this.userRepository.save(user);
    }

    // Deletar um usuário
    async remove(id: string): Promise<void> {
        const user = await this.findOne(id);
        await this.userRepository.remove(user);
    }
}
