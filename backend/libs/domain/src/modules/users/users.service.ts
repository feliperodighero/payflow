import { HttpException, Inject, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '@app/infra/database/entities/user.entity';
import { CreateUserDto, GoogleUserDto, UpdateUserDto } from './dtos/user.dto';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import Redis from 'ioredis';
import { Organization } from '@app/infra/database/entities/organization.entity';
import * as crypto from 'crypto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UserInviteToOrgEvent } from '@app/domain/events/user.events';
import { json } from 'stream/consumers';

@Injectable()
export class UsersService {
    private redisClient: Redis;

    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,

        @InjectRepository(Organization)
        private readonly organizationRepository: Repository<Organization>,

        private readonly eventEmitter: EventEmitter2
    ) {
        this.redisClient = new Redis(process.env.REDIS_URL || 'redis://redis:6379');
    }

    async create(data: CreateUserDto, organizationId?: string): Promise<User> {
        const userExists = await this.userRepository.findOne({ where: { email: data.email } });
        if (userExists) {
            throw new HttpException('Email already in use', 400);
        }

        const hashedPassword = await bcrypt.hash(data.password, 10);
        const user = this.userRepository.create({
            ...data,
            password: hashedPassword,
            is_verified: false,
        });

        await this.userRepository.save(user);

        return user;
    }

    async receiveNewFromGoogle(user: GoogleUserDto): Promise<User> {
        const existingUser = await this.userRepository.findOne({ where: { email: user.email } });
        if (existingUser) {
            return existingUser;
        }

        console.log(`User data: ${JSON.stringify(user)}`);

        const newUser = this.userRepository.create({
            email: user.email,
            first_name: user.first_name,
            last_name: user.last_name,
            password: '', // No password yet
            is_verified: true,
            role: 'admin',
        });

        await this.userRepository.save(newUser);
        return newUser;
    }

    async inviteUser(email: string, role: string, organizationId: string) {
        const organization = await this.organizationRepository.findOne({ where: { id: organizationId } });
        if (!organization) {
            throw new NotFoundException('Organization not found');
        }

        let user = await this.userRepository.findOne({ where: { email } });
        if (user) {
            throw new HttpException('User already registered', 400);
        }

        user = this.userRepository.create({
            email,
            first_name: '',
            last_name: '',
            is_verified: false,
            role: role,
            organization,
            // No password yet - will be set during account completion
        });

        await this.userRepository.save(user);

        const token = uuidv4();
        const tokenHash = await bcrypt.hash(token, 10);

        await this.redisClient.set(`invite:${email}`, tokenHash, 'EX', 60 * 60 * 24);

        this.eventEmitter.emit('user.inviteToOrg', new UserInviteToOrgEvent(email, token, organizationId));

        console.log(`Invitation token for ${email}: ${token}`); // For development

        return { message: 'Invitation sent successfully' };
    }

    async completeInvitedUserRegistration(
        email: string,
        token: string,
        userData: CreateUserDto
    ): Promise<User> {
        const user = await this.userRepository.findOne({ where: { email } });
        if (!user) {
            throw new NotFoundException(`No invitation found for email ${email}`);
        }

        const storedTokenHash = await this.redisClient.get(`invite:${email}`);
        if (!storedTokenHash) {
            throw new UnauthorizedException('Invitation expired or invalid');
        }

        const isValidToken = await bcrypt.compare(token, storedTokenHash);
        if (!isValidToken) {
            throw new UnauthorizedException('Invalid invitation token');
        }

        const hashedPassword = await bcrypt.hash(userData.password, 10);

        user.first_name = userData.first_name;
        user.last_name = userData.last_name;
        user.password = hashedPassword;
        user.is_verified = true;

        await this.userRepository.save(user);

        await this.redisClient.del(`invite:${email}`);

        return user;
    }

    async generateInvite(organizationId: string): Promise<{ invite: string }> {
        const organization = await this.organizationRepository.findOne({ where: { id: organizationId } });
        if (!organization) {
            throw new NotFoundException('Organization not found');
        }

        const token = crypto.randomBytes(16).toString('hex');
        await this.redisClient.set(`generated-invite:${token}`, organizationId, 'EX', 604800);
        console.log(`Stored invite in Redis: generated-invite:${token} -> ${organizationId}`);

        const inviteLink = `${process.env.FRONTEND_URL}/organization/join/${token}`;
        return { invite: inviteLink };
    }

    async joinOrganization(userId: string, token: string): Promise<{ message: string }> {
        const organizationId = await this.redisClient.get(`generated-invite:${token}`);
        if (!organizationId) {
            throw new UnauthorizedException('Invalid or expired token');
        }

        const user = await this.userRepository.findOne({ where: { id: userId } });
        if (!user) {
            throw new NotFoundException('User not found');
        }

        const organization = await this.organizationRepository.findOne({ where: { id: organizationId } });
        if (!organization) {
            throw new NotFoundException('Organization not found');
        }

        if (user.organization) {
            throw new HttpException('User already belongs to an organization', 400);
        }

        user.organization = organization;
        await this.userRepository.save(user);

        return { message: 'Successfully joined the organization' };
    }

    async findAll(organizationId: string): Promise<User[]> {
        return this.userRepository.find({ where: { organization: { id: organizationId } } });
    }

    async findOne(id: string, organizationId?: string): Promise<User> {
        const user = await this.userRepository.findOne({ where: { id, organization: { id: organizationId } } });
        if (!user) {
            throw new NotFoundException(`User with id ${id} not found`);
        }
        return user;
    }

    async findByEmail(email: string): Promise<User | null> {
        const user = await this.userRepository.findOne({ where: { email }, relations: ['organization'] });
        if (!user) {
            console.log(`User with email ${email} not found`);
            // throw new NotFoundException(`User with email ${email} not found`);
        }
        return user;
    }

    async update(id: string, data: UpdateUserDto, organizationId: string, reqUser: User): Promise<User> {
        const user = await this.findOne(id, organizationId);

        if (reqUser.role !== 'admin' && data.role === "admin") {
            throw new UnauthorizedException('Only admins can update user`s role');
        }

        Object.assign(user, data);
        return this.userRepository.save(user);
    }

    async attachUserToOrg(userId: string, organizationId: string): Promise<User> {
        const existingUser = await this.userRepository.findOne({ where: { id: userId } });
        if (!existingUser) {
            throw new NotFoundException(`User with id ${userId} not found`);
        }

        const organization = await this.organizationRepository.findOne({ where: { id: organizationId } });
        if (!organization) {
            throw new NotFoundException(`Organization with id ${organizationId} not found`);
        }

        existingUser.organization = organization;

        return this.userRepository.save(existingUser);
    }

    async dettachUserFromOrg(userId: string, organizationId: string): Promise<User> {
        const existingUser = await this.userRepository.findOne({ where: { id: userId, organization: { id: organizationId } } });
        if (!existingUser) {
            throw new NotFoundException(`User does not belong to this organization`);
        }

        existingUser.organization = null;
        existingUser.role = "admin";

        return this.userRepository.save(existingUser);
    }

    async validateEmail(id: string): Promise<any> {
        const user = await this.userRepository.findOne({ where: { id } });
        if (!user) {
            throw new NotFoundException(`User with not found`);
        }

        if (user.is_verified) {
            throw new HttpException('User already verified', 400);
        }

        await this.userRepository.update(user.id, { is_verified: true });

        return { message: 'E-mail successfully confirmed!' };
    }

    // Deletar um usuário
    async remove(id: string, organizationId: string): Promise<void> {
        const user = await this.findOne(id, organizationId);
        await this.userRepository.remove(user);
    }
}
