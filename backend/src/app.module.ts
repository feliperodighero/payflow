// Modules
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { OrganizationsModule } from './modules/organizations/organizations.module';
import { CustomersModule } from './modules/customers/customers.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { ProductsModule } from './modules/products/products.module';
import { SubscriptionsModule } from './modules/subscriptions/subscriptions.module';
import { InvoicesModule } from './modules/invoices/invoices.module';
import { ScheduleModule } from '@nestjs/schedule';

// Common
import { CronCommand } from './common/commands/subscription-cron.command';

// Entities
import { Organization } from './database/entities/organization.entity';
import { Invoice } from './database/entities/invoice.entity';
import { Product } from './database/entities/product.entity';
import { Subscription } from './database/entities/subscription.entity';
import { Customer } from './database/entities/customer.entity';

// Controllers
import { AppController } from './app.controller';

// Services
import { AppService } from './app.service';
import { SubscriptionCronService } from './modules/subscriptions/subscription-cron.service';

// Seed
import { SeedService } from './database/seed/seed.service';

@Module({
  imports: [
    ConfigModule.forRoot(),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      username: process.env.DB_USER,
      password: process.env.DB_PASS,
      database: process.env.DB_NAME,
      entities: [Organization, Customer, Product, Subscription, Invoice],
      autoLoadEntities: true,
      synchronize: true, // Em produção, usar migrations
    }),
    ScheduleModule.forRoot(),
    OrganizationsModule,
    CustomersModule,
    PaymentsModule,
    ProductsModule,
    SubscriptionsModule,
    InvoicesModule,
  ],
  controllers: [AppController],
  providers: [AppService, SeedService, CronCommand],
})
export class AppModule {}
