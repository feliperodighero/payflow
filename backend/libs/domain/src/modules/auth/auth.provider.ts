import { IAuthService } from './interfaces/auth.service.interface';
import { SupabaseAuthService } from './services/supabase-auth.service';
import { LocalAuthService } from './services/local-auth.service';
import { Repository } from 'typeorm';
import { User } from '@app/infra/database/entities/user.entity';
import { JwtService } from '@nestjs/jwt';
import { UsersModule } from '../users/users.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UsersService } from '../users/users.service';
import { EventEmitter2 } from '@nestjs/event-emitter';

export const AuthProvider = {
  provide: 'IAuthService',
  useFactory: (
    usersService: UsersService,
    jwtService: JwtService,
    eventEmitter2: EventEmitter2,
  ) => {
    const useSupabase = process.env.USE_SUPABASE === 'true';
    if (useSupabase) {
      return new SupabaseAuthService(
        usersService
      );
    } else {
      return new LocalAuthService(
        usersService,
        jwtService,
        eventEmitter2,
      );
    }
  },
  inject: [UsersService, JwtService, EventEmitter2],
};
