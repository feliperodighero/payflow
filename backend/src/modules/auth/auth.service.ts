import { Inject, Injectable, Logger, NotFoundException, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../database/entities/user.entity';
import { AuthDto } from './auth.dto';
import { ConfigService } from '@nestjs/config';
import { v4 as uuidv4 } from 'uuid';
import Redis from 'ioredis';
import { SupabaseAuthService } from '../supabase/supabase.auth.service';


@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
        private readonly jwtService: JwtService,
        private readonly supabaseAuthService: SupabaseAuthService,
        @Inject('REDIS_CLIENT') private readonly redisClient: Redis,
    ) { }

    async signUp(data: AuthDto): Promise<User> {
        const { email, password, first_name, last_name } = data;

        if (process.env.USE_SUPABASE === 'true') {
            const { user, session } = await this.supabaseAuthService.signUp(email, password);
            if (!user) {
                throw new UnauthorizedException('Supabase sign up failed');
            }

            console.log(session);

            const newUser = this.userRepository.create({
                email: user.email,
                first_name,
                last_name,
                is_verified: true,
                role: 'admin',
            });
            return newUser;
        }

        const userExists = await this.userRepository.findOne({ where: { email } });
        if (userExists) {
            throw new UnauthorizedException('Email already in use');
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = this.userRepository.create({
            email,
            password: hashedPassword,
            first_name,
            last_name,
            is_verified: false,
            role: 'admin',
        });

        await this.userRepository.save(user);

        const token = uuidv4();
        console.log(token);

        const tokenHash = await bcrypt.hash(token, 10);
        await this.redisClient.set(`confirmation:${user.email}`, tokenHash, 'EX', 60 * 60 * 24);

        // Emitir evento de envio de e-mail
        // this.eventEmitter.emit('user.emailConfirmation', { email: user.email, token });

        return user;
    }


    async signIn(data: AuthDto): Promise<{ access_token: string }> {
        const { email, password } = data;

        if (process.env.USE_SUPABASE === 'true') {
            const { session } = await this.supabaseAuthService.signIn(email, password);
            if (!session || !session.access_token) {
                throw new UnauthorizedException('Supabase sign in failed');
            }
            return { access_token: session.access_token };
        }

        const user = await this.userRepository.findOne({ where: { email } });
        if (!user) {
            throw new NotFoundException('User not found');
        }

        if (!user.is_verified) {
            throw new UnauthorizedException('Account not verified. Check your email.');
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const payload = { email: user.email, sub: user.id };
        const access_token = this.jwtService.sign(payload);

        console.log('JWT_SECRET:', process.env.JWT_SECRET);
        console.log(access_token);

        // Salvando o token no Redis com prefixo seguro
        await this.redisClient.set(`auth:token:${user.id}`, access_token, 'EX', 3600);

        return { access_token };
    }


    async validateToken(access_token: string): Promise<boolean> {
        const token = await this.redisClient.get(`auth:token:${access_token}`);
        return token !== null;
    }

    async logout(access_token: string): Promise<void> {
        await this.redisClient.del(`auth:token:${access_token}`);
    }
}
