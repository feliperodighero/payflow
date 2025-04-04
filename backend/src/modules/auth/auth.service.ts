import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { User } from '../../database/entities/user.entity';
import { AuthDto } from './dtos/auth.dto';
import { IAuthService } from './interfaces/auth.service.interface';

@Injectable()
export class AuthService {
  constructor(
    @Inject('IAuthService') private readonly authService: IAuthService,
  ) {}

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

  async validateUserEmail(email: string, token?: string): Promise<boolean> {
    const valid = await this.authService.validateUserEmail(email, token);
    return valid;
  }

  async resendVerificationEmail(email: string): Promise<void> {
    await this.authService.resendVerificationEmail(email);
  }

  async logout(access_token: string): Promise<void> {
    await this.authService.logout(access_token);
  }
}
