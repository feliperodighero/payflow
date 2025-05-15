import {
    BadRequestException,
    Injectable,
    InternalServerErrorException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
// import { generateFromEmail } from 'unique-username-generator';
import { UsersService } from '../../users/users.service';
import { GoogleUserDto } from '../../users/dtos/user.dto';
import Redis from 'ioredis';

@Injectable()
export class GoogleOauthService {
    private redisClient: Redis;

    constructor(
        private jwtService: JwtService,
        private readonly usersService: UsersService,
    ) {
        this.redisClient = new Redis(process.env.REDIS_URL || 'redis://redis:6379');
    }

    generateJwt(payload) {
        return this.jwtService.sign(payload);
    }

    async signIn(user: GoogleUserDto): Promise<string> {
        if (!user) {
            throw new BadRequestException('Unauthenticated');
        }

        const newUser = await this.usersService.receiveNewFromGoogle(user);

        const access_token = this.generateJwt({
            user: newUser,
            organizationId: newUser.organization ? newUser.organization.id : null,
        });

        await this.redisClient.set(
            `auth:token:${newUser.id}`,
            access_token,
            'EX',
            3600,
        );

        return access_token;
    }
}
