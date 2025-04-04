// Modules
import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { EmailModule } from './modules/emails/emails.module';
import { OrganizationsModule } from './modules/organizations/organizations.module';
import { CustomersModule } from './modules/customers/customers.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { ProductsModule } from './modules/products/products.module';
import { SubscriptionsModule } from './modules/subscriptions/subscriptions.module';
import { InvoicesModule } from './modules/invoices/invoices.module';
import { ScheduleModule } from '@nestjs/schedule';
import { AuthModule } from './modules/auth/auth.module';
import { ListenersModule } from './listeners/listeners.module';

// Entities
import { Organization } from './database/entities/organization.entity';
import { Invoice } from './database/entities/invoice.entity';
import { Product } from './database/entities/product.entity';
import { Subscription } from './database/entities/subscription.entity';
import { Customer } from './database/entities/customer.entity';
import { User } from './database/entities/user.entity';

// Controllers
import { AppController } from './app.controller';

// Services
import { AppService } from './app.service';

// Seed
import { SeedService } from './database/seed/seed.service';

@Module({
  imports: [
    ConfigModule.forRoot(),
    EventEmitterModule.forRoot(),
    TypeOrmModule.forRootAsync({
      useFactory: () => {
        const isSupabase = process.env.USE_SUPABASE === 'true';
        return {
          type: 'postgres',
          host: isSupabase ? process.env.SUPABASE_HOST : process.env.DB_HOST,
          port: Number(
            isSupabase ? process.env.SUPABASE_PORT : process.env.DB_PORT,
          ),
          username: isSupabase
            ? process.env.SUPABASE_USER
            : process.env.DB_USER,
          password: isSupabase
            ? process.env.SUPABASE_PASS
            : process.env.DB_PASS,
          database: isSupabase
            ? process.env.SUPABASE_NAME
            : process.env.DB_NAME,
          entities: [
            Organization,
            Customer,
            Product,
            Subscription,
            Invoice,
            User,
          ],
          autoLoadEntities: true,
          synchronize: true, // Em produção, usar migrations
        };
      },
    }),
    ScheduleModule.forRoot(),
    AuthModule,
    EmailModule,
    OrganizationsModule,
    CustomersModule,
    PaymentsModule,
    ProductsModule,
    SubscriptionsModule,
    InvoicesModule,
    ListenersModule,
  ],
  controllers: [AppController],
  providers: [AppService, SeedService],
})
export class AppModule {}
