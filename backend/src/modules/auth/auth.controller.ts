import {
  Controller,
  Post,
  Body,
  Get,
  Put,
  Request,
  UseGuards,
  UnauthorizedException,
  Query,
  HttpException,
  Inject,
  Res,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthDto } from './dtos/auth.dto';
import { JwtAuthGuard } from '../../common/guards/JwtAuthGuard';
import { Public } from '../../common/decorators/public.decorator'; // Decorador para permitir acesso sem autenticação, como no signup
import { UsersService } from '../users/users.service';
import { SupabaseAuthGuard } from 'src/common/guards/SupabaseAuthGuard';
import { Response } from 'express';

const AuthGuard =
  process.env.USE_SUPABASE === 'true' ? SupabaseAuthGuard : JwtAuthGuard;

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
  ) { }

  @Public()
  @Post('signup')
  async signUp(@Body() data: AuthDto) {
    return this.authService.signUp(data);
  }

  @Public()
  @Post('resend-verification')
  async resendConfirmationEmail(@Body() { email }) {
    console.log('Resending confirmation email to:', email);

    await this.authService.resendConfirmationEmail(email);
    return { message: 'Confirmation email resent' };
  }

  @Public()
  @Post('login')
  async signIn(@Body() data: AuthDto) {
    const result = await this.authService.signIn(data);
    return result;
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  async logout(@Request() req) {
    const access_token = req.headers['authorization'].split(' ')[1];
    if (!access_token) {
      throw new UnauthorizedException('Token not found');
    }

    await this.authService.logout(access_token);
    return { message: 'Logout done' };
  }

  @Public()
  @Get('validate')
  async validateEmail(
    @Query('email') email: string,
    @Query('token') token: string,
    @Res() res: Response,
  ) {
    try {
      const result = await this.authService.validateEmail(email, token);
      return res.status(200).json(result);
    } catch (error) {
      throw new HttpException(error.message, error.status || 500);
    }
  }

  @UseGuards(AuthGuard)
  @Get('verify')
  async validateUser(@Request() req) {
    const access_token = req.headers['authorization'].split(' ')[1];
    if (!access_token) {
      throw new UnauthorizedException('Token not found in headers');
    }
    const { user, isAuthenticated } =
      await this.authService.validateToken(access_token);
    return { user, isAuthenticated };
  }

  @UseGuards(AuthGuard)
  @Put('change-password')
  async changePassword(@Request() req, @Body('password') password: string) {
    const access_token = req.headers['authorization'].split(' ')[1];
    if (!access_token) {
      throw new UnauthorizedException('Token not found in headers');
    }

    const response = await this.authService.changePassword(access_token, password);
    return response;
  }

  @Public()
  @Post('forgot-password')
  async forgotPassword(@Body('email') email: string) {
    return await this.authService.forgotPassword(email);
  }

  @Public()
  @Post('reset-password')
  async resetPassword(
    @Body('email') email: string,
    @Body('token') token: string,
    @Body('password') password: string,
  ) {
    return await this.authService.resetPassword(email, token, password);
  }
}
