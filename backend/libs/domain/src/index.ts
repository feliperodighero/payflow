// Core modules
export * from './core/core.module';
export * from './core/event-emmiter/events.module';
export * from './core/schedule/schedule.module';

// Infrastructure modules
export * from './infraestructure/infraestructure.module';
export * from './infraestructure/rabbitmq/rabbitmq.module';
export * from './infraestructure/logger/logger.module';
export * from './infraestructure/emails/emails.module';
export * from './infraestructure/jobs/jobs.module';

// Feature modules
export * from './modules/auth/auth.module';
export * from './modules/users/users.module';
export * from './modules/users/users.service';
export * from './modules/users/dtos/user.dto';
export * from './events/user.events';

export * from './modules/organizations/organizations.module';
export * from './modules/organizations/organizations.service';
export * from './modules/organizations/organization.dto';

export * from './modules/customers/customers.module';
export * from './modules/customers/customers.service';
export * from './modules/customers/customer.dto';

export * from './modules/products/products.module';
export * from './modules/products/products.service';
export * from './modules/products/products.dto';

export * from './modules/subscriptions/subscriptions.module';
export * from './modules/subscriptions/subscriptions.service';
export * from './modules/subscriptions/subscription-cron.service';
export * from './modules/subscriptions/subscription.dto';

export * from './modules/invoices/invoices.module';
export * from './modules/invoices/invoices.service';
export * from './modules/invoices/dtos/invoices.dto';

export * from './modules/notifications/notifications.module';
export * from './modules/notifications/notifications.service';
export * from './modules/notifications/dtos/notification.dto';

export * from './modules/payments/payments.module';
export * from './modules/payments/payments.service';

// Shared
export * from './shared/shared.module';
export * from './shared/middlewares/auth.middleware';
export * from './shared/decorators/public.decorator';
export * from './shared/decorators/rolePermission.decorator';