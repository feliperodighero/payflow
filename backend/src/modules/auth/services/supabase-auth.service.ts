import { IAuthService } from '../interfaces/auth.service.interface';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/core/database/entities/user.entity';
import { Repository } from 'typeorm';
import { createClient } from '@supabase/supabase-js';
import {
  HttpException,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

export class SupabaseAuthService implements IAuthService {
  private supabase = createClient(
    process.env.SUPABASE_URL || '',
    process.env.SUPABASE_API_KEY || '',
  );

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) { }

  async signup(
    email: string,
    password: string,
    first_name: string,
    last_name: string,
  ) {
    const existingUser = await this.userRepository.findOne({
      where: { email },
    });
    if (existingUser) {
      throw new HttpException('User already exists', 400);
    }

    const { data, error } = await this.supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      throw new Error(error.message);
    }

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

  async resendConfirmationEmail(email: string): Promise<void> {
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

    const { error: resendError } = await this.supabase.auth.resend({
      type: 'signup',
      email,
      options: {
        emailRedirectTo: `${process.env.FRONTEND_URL}/auth/validate`,
      },
    });

    if (resendError) {
      console.log(resendError);
      throw new HttpException('Error resending confirmation email', 500);
    }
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

  async validateEmail(email: string, token?: string): Promise<any> {
    // Implementação específica do Supabase para validação de email
    // ...
  }

  async logout(access_token: string): Promise<void> {
    await this.supabase.auth.signOut();
  }

  async changePassword(access_token: string, password: string): Promise<void> {
    const { error } = await this.supabase.auth.updateUser({
      password,
    });

    if (error) {
      throw new UnauthorizedException('Invalid credentials');
    }
  }

  async forgotPassword(email: string): Promise<any> {
    const { error } = await this.supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.FRONTEND_URL}/auth/reset-password`,
    });
  }

  async resetPassword(email: string, token: string, newPassword: string): Promise<any> {
    const { error } = await this.supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.FRONTEND_URL}/auth/reset-password`,
    });
  }

}
