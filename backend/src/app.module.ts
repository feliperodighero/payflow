// Modules
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { ClientsModule } from './modules/clients/clients.module';
import { CustomersModule } from './modules/customers/customers.module';
import { ProductsModule } from './modules/products/products.module';
import { SubscriptionsModule } from './modules/subscriptions/subscriptions.module';
import { InvoicesModule } from './modules/invoices/invoices.module';

// Entities
import { Client } from './entities/client.entity';
import { Invoice } from './entities/invoice.entity';
import { Product } from './entities/product.entity';
import { Subscription } from './entities/subscription.entity';
import { Customer } from './entities/customer.entity';

// Controllers
import { AppController } from './app.controller';

// Services
import { AppService } from './app.service';


@Module({
  imports: [
    ConfigModule.forRoot(),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DATABASE_HOST,
      port: Number(process.env.DATABASE_PORT),
      username: process.env.DATABASE_USER,
      password: process.env.DATABASE_PASSWORD,
      database: process.env.DATABASE_NAME,
      entities: [Client, Customer, Product, Subscription, Invoice],
      autoLoadEntities: true,
      synchronize: true, // Em produção, usar migrations
    }),
    ClientsModule,
    CustomersModule,
    ProductsModule,
    SubscriptionsModule,
    InvoicesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
