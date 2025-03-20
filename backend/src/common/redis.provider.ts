import { Provider } from '@nestjs/common';
import * as Redis from 'ioredis';

export const RedisProvider: Provider = {
    provide: 'REDIS_CLIENT',
    useFactory: () => {
        return new Redis.default({
            host: process.env.REDIS_HOST || '127.0.0.1',
            port: Number(process.env.REDIS_PORT) || 6379,
        });
    },
};
