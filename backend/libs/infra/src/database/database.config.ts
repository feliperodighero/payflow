import { DataSourceOptions } from 'typeorm';
import * as dotenv from 'dotenv';
import { join } from 'path';

// Importar classes das entidades
import { Customer } from './entities/customer.entity';
import { Invoice } from './entities/invoice.entity';
import { Notification } from './entities/notification.entity';
import { Organization } from './entities/organization.entity';
import { Product } from './entities/product.entity';
import { Subscription } from './entities/subscription.entity';
import { User } from './entities/user.entity';
import { WebhookEndpoint } from './entities/webhook_endpoints.entity';
import { WebhookLog } from './entities/webhook_log.entity';

dotenv.config();

const isSupabase = process.env.USE_SUPABASE === 'true';

export const databaseConfig: DataSourceOptions = {
    type: 'postgres',
    host: isSupabase ? process.env.SUPABASE_HOST : process.env.DB_HOST,
    port: Number(isSupabase ? process.env.SUPABASE_PORT : process.env.DB_PORT),
    username: isSupabase ? process.env.SUPABASE_USER : process.env.DB_USER,
    password: isSupabase ? process.env.SUPABASE_PASS : process.env.DB_PASS,
    database: isSupabase ? process.env.SUPABASE_NAME : process.env.DB_NAME,
    entities: [
        Customer,
        Invoice,
        Notification,
        Organization,
        Product,
        Subscription,
        User,
        WebhookEndpoint,
        WebhookLog
    ],
    migrations: [join(__dirname, '../../../../dist/libs/infra/database/migrations/**/*.js')],
    synchronize: false,
    logging: process.env.NODE_ENV !== 'production',
};
