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
import { databaseConfig } from './database.config';
import { DataSourceOptions } from 'typeorm';
import { SeedService } from './seed/seed.service';

@Module({
    imports: [
        TypeOrmModule.forRootAsync({
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => {
                return {
                    ...databaseConfig,
                } as DataSourceOptions;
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
    providers: [SeedService],
    exports: [TypeOrmModule, SeedService]
})
export class DatabaseModule { }
