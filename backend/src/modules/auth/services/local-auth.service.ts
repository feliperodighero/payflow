import { InjectRepository } from '@nestjs/typeorm';
import { IAuthService } from '../interfaces/auth.service.interface';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { User } from 'src/database/entities/user.entity';
import { Repository } from 'typeorm';
import {
  HttpException,
  Inject,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import Redis from 'ioredis';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from 'src/modules/users/users.service';
import { AuthEmailConfirmationEvent } from 'src/events/auth.events';
import { UserChangePasswordEvent } from 'src/events/user.events';
export class LocalAuthService implements IAuthService {
  private redisClient: Redis;

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly eventEmitter: EventEmitter2,
  ) {
    this.redisClient = new Redis(process.env.REDIS_URL || 'redis://redis:6379');
  }

  async signup(
    email: string,
    password: string,
    first_name: string,
    last_name: string,
  ) {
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
    await this.redisClient.set(`confirmation:${user.email}`, tokenHash, 'EX', 60 * 60 * 24); // Valido por 24 horas

    // Emitir evento de envio de e-mail
    this.eventEmitter.emit('auth.emailConfirmation', new AuthEmailConfirmationEvent(user.email, user.first_name, token));

    console.log('User created:', user);

    return user;
  }

  async resendConfirmationEmail(email: string) {
    const user = await this.userRepository.findOne({ where: { email } });

    console.log(user);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.is_verified) {
      throw new HttpException('User already verified', 400);
    }

    const token = uuidv4();
    console.log(token);

    const tokenHash = await bcrypt.hash(token, 10);
    await this.redisClient.set(`confirmation:${user.email}`, tokenHash, 'EX', 60 * 60 * 24);

    // Emitir evento de envio de e-mail
    this.eventEmitter.emit('auth.emailConfirmation', new AuthEmailConfirmationEvent(user.email, user.first_name, token));

    return { message: 'E-mail de confirmação reenviado com sucesso!' };

  }

  async login(email: string, password: string) {
    const user = await this.userRepository.findOne({
      where: { email },
      relations: ['organization'],
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!user.is_verified) {
      throw new UnauthorizedException(
        'Account not verified. Check your email.',
      );
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = {
      email: user.email,
      sub: user.id,
      role: user.role,
      organizationId: user.organization?.id || null,
    };

    const access_token = this.jwtService.sign(payload);

    console.log('JWT_SECRET:', process.env.JWT_SECRET);
    console.log(access_token);

    await this.redisClient.set(
      `auth:token:${user.id}`,
      access_token,
      'EX',
      3600,
    );

    return { access_token, needsOrganization: !user.organization };
  }

  async validateToken(
    access_token: string,
  ): Promise<{ user: any; isAuthenticated: boolean }> {
    try {
      const decoded = this.jwtService.verify(access_token);
      const token = await this.redisClient.get(`auth:token:${decoded.sub}`);
      return { user: decoded.sub, isAuthenticated: token === access_token };
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }

  async validateEmail(email: string, token: string): Promise<any> {
    const user = await this.userRepository.findOne({ where: { email } });

    if (!user) {
      throw new NotFoundException(`User with email ${email} not found`);
    }

    if (user.is_verified) {
      throw new HttpException('User already verified', 400);
    }

    const storedTokenHash = await this.redisClient.get(`confirmation:${email}`);
    if (!storedTokenHash) {
      throw new UnauthorizedException('Invalid or expired token');
    }

    const isValid = await bcrypt.compare(token, storedTokenHash);
    if (!isValid) {
      throw new UnauthorizedException('Invalid token');
    }

    await this.userRepository.update(user.id, { is_verified: true });
    await this.redisClient.del(`confirmation:${email}`);

    return { message: 'E-mail successfully confirmed!' };
  }

  async resendVerificationEmail(email: string): Promise<void> {
    const user = await this.userRepository.findOne({ where: { email } });

    if (!user) {
      throw new NotFoundException(`User with email ${email} not found`);
    }

    if (user.is_verified) {
      throw new HttpException('User already verified', 400);
    }

    const token = uuidv4();
    const tokenHash = await bcrypt.hash(token, 10);
    const timestamp = Date.now();

    // Limpa a chave antiga se existir
    await this.redisClient.del(`confirmation:${email}`);

    // Armazena o novo token com timestamp
    await this.redisClient.hset(
      `confirmation:${email}`,
      timestamp.toString(),
      tokenHash,
    );

    // Define expiração de 24 horas para o conjunto de tokens
    await this.redisClient.expire(`confirmation:${email}`, 60 * 60 * 24);

    this.eventEmitter.emit(
      'auth.emailConfirmation',
      new AuthEmailConfirmationEvent(user.email, user.first_name, token),
    );
  }

  async logout(access_token: string): Promise<void> {
    try {
      const decoded = this.jwtService.verify(access_token);
      const userId = decoded.sub;
      console.log('User ID:', userId);

      await this.redisClient.del(`auth:token:${userId}`);
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }

  async changePassword(access_token: string, password: string): Promise<any> {
    try {
      const decoded = this.jwtService.verify(access_token);
      const userId = decoded.sub;

      const user = await this.userRepository.findOne({ where: { id: userId } });
      if (!user) {
        throw new NotFoundException('User not found');
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      await this.userRepository.update(userId, { password: hashedPassword });

      return { message: 'Password changed successfully!' };
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }

  async forgotPassword(email: string): Promise<any> {
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const token = uuidv4();
    const tokenHash = await bcrypt.hash(token, 10);
    await this.redisClient.set(`reset:${email}`, tokenHash, 'EX', 60 * 60);

    this.eventEmitter.emit('user.changePassword', new UserChangePasswordEvent(user.email, user.first_name, token));

    return { message: 'Password reset instructions sent to your email' };
  }

  async resetPassword(email: string, token: string, newPassword: string): Promise<any> {
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const storedTokenHash = await this.redisClient.get(`reset:${email}`);
    if (!storedTokenHash) {
      throw new UnauthorizedException('Invalid or expired token');
    }

    const isValidToken = await bcrypt.compare(token, storedTokenHash);
    if (!isValidToken) {
      throw new UnauthorizedException('Invalid token');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await this.userRepository.update(user.id, { password: hashedPassword });
    await this.redisClient.del(`reset:${email}`);

    return { message: 'Password reset successfully' };
  }
}
