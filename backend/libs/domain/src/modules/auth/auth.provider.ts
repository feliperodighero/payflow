import { SupabaseAuthService } from './services/supabase-auth.service';
import { LocalAuthService } from './services/local-auth.service';
import { JwtService } from '@nestjs/jwt';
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
