import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { Organization } from './entities/organization.entity';
import { User } from './entities/user.entity';
import { Customer } from './entities/customer.entity';
import { Invoice } from './entities/invoice.entity';
import { Notification } from './entities/notification.entity';
import { Product } from './entities/product.entity';
import { Subscription } from './entities/subscription.entity';


@Module({
    imports: [
        TypeOrmModule.forRootAsync({
            inject: [ConfigService],
            useFactory: (config: ConfigService) => {
                const isSupabase = config.get('USE_SUPABASE') === 'true';

                return {
                    type: 'postgres',
                    host: isSupabase ? config.get('SUPABASE_HOST') : config.get('DB_HOST'),
                    port: Number(isSupabase ? config.get('SUPABASE_PORT') : config.get('DB_PORT')),
                    username: isSupabase ? config.get('SUPABASE_USER') : config.get('DB_USER'),
                    password: isSupabase ? config.get('SUPABASE_PASS') : config.get('DB_PASS'),
                    database: isSupabase ? config.get('SUPABASE_NAME') : config.get('DB_NAME'),
                    entities: [__dirname + '/entities/*.entity.{ts,js}'],
                    migrations: [__dirname + '/migrations/*.{ts,js}'],
                    synchronize: false,
                    logging: true,
                };
            },
        }),
        TypeOrmModule.forFeature([
            User, Organization,
            Customer,
            Invoice,
            Notification,
            Product,
            Subscription
        ]),
    ],
    providers: [],
    exports: [TypeOrmModule]
})
export class DatabaseModule { }
