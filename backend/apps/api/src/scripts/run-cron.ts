import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { SubscriptionCronService } from '@app/domain/modules/subscriptions/subscription-cron.service';

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);
    const cronService = app.get(SubscriptionCronService);

    console.log('📌 Rodando SubscriptionCronService via CLI...');
    await cronService.handleSubscriptionExpiration();
    console.log('✅ Finalizado!');

    await app.close();
}

bootstrap();