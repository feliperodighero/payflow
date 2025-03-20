import 'dotenv/config';

import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '../users/users.module';
import { RedisModule } from '../../common/redis.module';

import { User } from '../../database/entities/user.entity';

import { AuthController } from './auth.controller';

import { AuthService } from './auth.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtStrategy } from 'src/common/utils/jwt.stategy';

@Module({
    imports: [
        TypeOrmModule.forFeature([User]),
        JwtModule.registerAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => ({
                secret: configService.get<string>('JWT_SECRET'),
                signOptions: { expiresIn: '60m' },
            }),
        }),
        UsersModule,
        ConfigModule.forRoot(),
        RedisModule,
    ],
    providers: [AuthService, ConfigService, JwtStrategy],
    controllers: [AuthController],
})
export class AuthModule { }
