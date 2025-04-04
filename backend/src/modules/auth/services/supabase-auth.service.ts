import { IAuthService } from '../interfaces/auth.service.interface';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/database/entities/user.entity';
import { Repository } from 'typeorm';
import { createClient } from '@supabase/supabase-js';
import {
  UnauthorizedException,
  NotFoundException,
  HttpException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';

export class SupabaseAuthService implements IAuthService {
  private supabase = createClient(
    process.env.SUPABASE_URL || '',
    process.env.SUPABASE_API_KEY || '',
  );

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async signup(
    email: string,
    password: string,
    first_name: string,
    last_name: string,
  ) {
    const { data, error } = await this.supabase.auth.signUp({
      email,
      password,
    });
    if (error) {
      throw new Error(error.message);
    }

    console.log(data);

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = this.userRepository.create({
      email: email,
      password: hashedPassword,
      first_name,
      last_name,
      is_verified: false,
      role: 'admin',
    });

    await this.userRepository.save(newUser);

    return newUser;
  }

  async login(email: string, password: string) {
    const { data, error } = await this.supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const { session, user } = data;
    return { access_token: session.access_token };
  }

  async validateToken(
    access_token: string,
  ): Promise<{ user: any; isAuthenticated: boolean }> {
    const { data, error } = await this.supabase.auth.getUser(access_token);
    if (error) {
      throw new UnauthorizedException('Invalid token');
    }
    return { user: data.user.id, isAuthenticated: true };
  }

  async validateUserEmail(email: string, token?: string): Promise<any> {
    // busca o usuário por email e se ele confirmou o email, define o is_verified no banco como true
  }

  async resendVerificationEmail(email: string): Promise<void> {
    const { data: user, error } = await this.supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (error) {
      throw new NotFoundException(`User with email ${email} not found`);
    }

    if (user.is_verified) {
      throw new HttpException('User already verified', 400);
    }

    const { error: signInError } = await this.supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${process.env.FRONTEND_URL}/auth/validate`,
      },
    });

    if (signInError) {
      throw new HttpException('Error sending verification email', 500);
    }
  }

  async logout(access_token: string): Promise<void> {
    await this.supabase.auth.signOut();
  }
}
