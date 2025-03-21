import { IAuthService } from './interfaces/auth.service.interface';
import { SupabaseAuthService } from './services/supabase-auth.service';
import { LocalAuthService } from './services/local-auth.service';
import { Repository } from 'typeorm';
import { User } from 'src/database/entities/user.entity';
import { JwtService } from '@nestjs/jwt';
import { UsersModule } from '../users/users.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UsersService } from '../users/users.service';

export const AuthProvider = {
    provide: 'IAuthService',
    useFactory:
        (
            userRepository: Repository<User>,
            usersService: UsersService,
            jwtService: JwtService,
        ) => {
            const useSupabase = process.env.USE_SUPABASE === 'true';
            if (useSupabase) {
                return new SupabaseAuthService(userRepository);
            } else {
                return new LocalAuthService(userRepository, usersService, jwtService);
            }
        },
    inject: [getRepositoryToken(User), UsersService, JwtService],
};

