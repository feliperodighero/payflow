import { Controller, Post, Body, Get, Request, UseGuards, UnauthorizedException, Query, NotFoundException, HttpException, Inject } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthDto } from './auth.dto';
import { JwtAuthGuard } from '../../common/guards/JwtAuthGuard';
import { Public } from '../../common/decorators/public.decorator'; // Decorador para permitir acesso sem autenticação, como no signup
import { UsersService } from '../users/users.service';
import Redis from 'ioredis';
import * as bcrypt from 'bcrypt';

@Controller('auth')
export class AuthController {
    constructor(
        private readonly authService: AuthService,
        private readonly usersService: UsersService,
        @Inject('REDIS_CLIENT') private readonly redisClient: Redis,
    ) { }

    @Public()
    @Post('signup')
    async signUp(@Body() data: AuthDto) {
        return this.authService.signUp(data);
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
            throw new UnauthorizedException('Token não encontrado');
        }

        await this.authService.logout(access_token);
        return { message: 'Logout bem-sucedido' };
    }

    @Public()
    @Get('validate')
    async validateEmail(@Query('email') email: string, @Query('token') token: string) {
        const user = await this.usersService.findByEmail(email);

        if (!user) {
            throw new NotFoundException(`User with email ${email} not found`);
        }

        if (user.is_verified) {
            throw new HttpException('User already verified', 400);
        }

        const storedTokenHash = await this.redisClient.get(`confirmation:${email}`);
        if (!storedTokenHash) {
            throw new UnauthorizedException('Token inválido ou expirado');
        }

        const isValid = await bcrypt.compare(token, storedTokenHash);
        if (!isValid) {
            throw new UnauthorizedException('Token inválido');
        }

        await this.usersService.setAsVerified(user.id);
        await this.redisClient.del(`confirmation:${email}`);

        return { message: 'E-mail confirmado com sucesso!' };
    }


}
