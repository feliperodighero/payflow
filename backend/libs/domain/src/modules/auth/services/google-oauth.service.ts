import {
    BadRequestException,
    Injectable,
    InternalServerErrorException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
// import { generateFromEmail } from 'unique-username-generator';
import { AuthDto } from '../dtos/auth.dto';
import { UsersService } from '../../users/users.service';

@Injectable()
export class AuthService {
    constructor(
        private jwtService: JwtService,
        private readonly usersService: UsersService,
    ) { }

    generateJwt(payload) {
        return this.jwtService.sign(payload);
    }

    async signIn(user) {
        if (!user) {
            throw new BadRequestException('Unauthenticated');
        }

        const userExists = await this.findUserByEmail(user.email);

        if (!userExists) {
            return this.registerUser(user);
        }

        return this.generateJwt({
            sub: userExists.id,
            email: userExists.email,
        });
    }

    async registerUser(user: AuthDto) {
        try {
            const newUser = await this.usersService.create(user);
            if (!newUser) {
                throw new BadRequestException('User already exists');
            }

            return this.generateJwt({
                sub: newUser.id,
                email: newUser.email,
            });
        } catch {
            throw new InternalServerErrorException();
        }
    }

    async findUserByEmail(email) {
        const user = await this.usersService.findByEmail(email);

        if (!user) {
            return null;
        }

        return user;
    }
}
