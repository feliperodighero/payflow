import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { SeedService } from "@app/infra/database/seed/seed.service";

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const seedService = app.get(SeedService);

  try {
    console.log("🌱 Iniciando processo de seed...");

    await seedService.seed();

    console.log("✅ Seed concluído com sucesso!");
  } catch (error) {
    console.error("❌ Erro ao executar seed:", error);
    process.exit(1);
  } finally {
    await app.close();
  }
}

bootstrap();