import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { SeedService } from "./database/seed/seed.service";

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const seedService = app.get(SeedService);

    await seedService.seedClients();
    await seedService.seedCustomers();
    await seedService.seedProducts();
    await seedService.seedSubscriptions();
    await seedService.seedInvoices();

  await app.close();
}

bootstrap().catch((err) => {
  console.error("Erro ao executar seed:", err);
  process.exit(1);
});
