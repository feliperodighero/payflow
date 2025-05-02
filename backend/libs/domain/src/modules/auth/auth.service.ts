import { Inject, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { User } from '@app/infra/database/entities/user.entity';
import { AuthDto } from './dtos/auth.dto';
import { IAuthService } from './interfaces/auth.service.interface';
import { LocalAuthService } from './services/local-auth.service';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    @Inject('IAuthService') private readonly authService: IAuthService,
  ) { }

  async signUp(data: AuthDto): Promise<User> {
    const { email, password, first_name, last_name } = data;
    const user = await this.authService.signup(
      email,
      password,
      first_name,
      last_name,
    );

    if (!user) {
      throw new UnauthorizedException('Sign up failed');
    }
    return user;
  }

  async resendConfirmationEmail(email: string): Promise<void> {
    const user = await this.authService.resendConfirmationEmail(email);

    if (!user) {
      throw new NotFoundException('User not found');
    }
  }

  async signIn(data: AuthDto): Promise<{ access_token: string }> {
    const { email, password } = data;

    const access_token = await this.authService.login(email, password);

    if (!access_token) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return access_token;
  }

  async validateToken(
    access_token: string,
  ): Promise<{ user: any; isAuthenticated: boolean }> {
    const { user, isAuthenticated } =
      await this.authService.validateToken(access_token);
    return { user, isAuthenticated };
  }

  async validateEmail(email: string, token?: string): Promise<boolean> {
    const valid = await this.authService.validateEmail(email, token);
    return valid;
  }

  async logout(access_token: string): Promise<void> {
    await this.authService.logout(access_token);
  }

  async changePassword(access_token: string, newPassword: string): Promise<{ message: string }> {
    return await this.authService.changePassword(access_token, newPassword);
  }

  async forgotPassword(email: string): Promise<{ message: string }> {
    return await this.authService.forgotPassword(email);
  }

  async resetPassword(email: string, token: string, newPassword: string): Promise<{ message: string }> {
    return await this.authService.resetPassword(email, token, newPassword);
  }
}


