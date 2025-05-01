// Modules
import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';

// Controllers
import { AppController } from './app.controller';

// Services
import { AppService } from './app.service';

// Seed
import { CoreModule } from '@app/domain/core/core.module';
import { AuthModule } from '@app/domain/modules/auth/auth.module';
import { ProductsModule } from '@app/domain/modules/products/products.module';
import { SubscriptionsModule } from '@app/domain/modules/subscriptions/subscriptions.module';
import { InvoicesModule } from '@app/domain/modules/invoices/invoices.module';
import { UsersModule } from '@app/domain/modules/users/users.module';
import { OrganizationsModule } from '@app/domain/modules/organizations/organizations.module';
import { CustomersModule } from '@app/domain/modules/customers/customers.module';
import { NotificationsModule } from '@app/domain/modules/notifications/notifications.module';
import { ConfigModule } from '@nestjs/config';
import { AuthMiddleware } from '@app/domain/shared/middlewares/auth.middleware';
import { DatabaseModule } from '@app/infra/database/database.module';

@Module({
  imports: [
    CoreModule,
    DatabaseModule,

    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    UsersModule,
    AuthModule,
    OrganizationsModule,
    NotificationsModule,
    SubscriptionsModule,
    CustomersModule,
    InvoicesModule,
    ProductsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(AuthMiddleware)
      .exclude(
        { path: 'auth/*path', method: RequestMethod.ALL },
      )
      .forRoutes('*');
  }
}