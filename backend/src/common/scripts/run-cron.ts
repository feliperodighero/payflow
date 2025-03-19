import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../../src/app.module';
import { SubscriptionCronService } from '../../../src/modules/subscriptions/subscription-cron.service';

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);
    const cronService = app.get(SubscriptionCronService);

    console.log('📌 Rodando SubscriptionCronService via CLI...');
    await cronService.handleSubscriptionExpiration();
    console.log('✅ Finalizado!');

    await app.close();
}

bootstrap();