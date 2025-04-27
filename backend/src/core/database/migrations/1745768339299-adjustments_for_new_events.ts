import { MigrationInterface, QueryRunner } from "typeorm";

export class AdjustmentsForNewEvents1745768339299 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Novos campos em "invoice"
        await queryRunner.query(`
        ALTER TABLE "invoices"
        ADD COLUMN "paidAt" date,
        ADD COLUMN "canceledAt" date,
        ADD COLUMN "createdBy" varchar NOT NULL DEFAULT 'system';
      `);

        // Novos campos em "notification"
        await queryRunner.query(`
        ALTER TABLE "notifications"
        ADD COLUMN "channel" varchar NOT NULL DEFAULT 'email',
        ADD COLUMN "status" varchar NOT NULL DEFAULT 'scheduled',
        ADD COLUMN "error" text,
        ADD COLUMN "retryCount" int NOT NULL DEFAULT 0;
      `);

        // Nova tabela: WebhookEndpoint
        await queryRunner.query(`
        CREATE TABLE "webhook_endpoints" (
          "id" uuid PRIMARY KEY,
          "organizationId" uuid REFERENCES "organizations" ("id") ON DELETE CASCADE,
          "url" varchar NOT NULL,
          "secret" varchar NOT NULL,
          "active" boolean NOT NULL DEFAULT true,
          "createdAt" timestamp NOT NULL DEFAULT now(),
          "updatedAt" timestamp NOT NULL DEFAULT now()
        );
      `);

        // Nova tabela: WebhookLog
        await queryRunner.query(`
        CREATE TABLE "webhook_logs" (
          "id" uuid PRIMARY KEY,
          "organizationId" uuid REFERENCES "organizations" ("id") ON DELETE CASCADE,
          "eventType" varchar NOT NULL,
          "payload" json NOT NULL,
          "responseCode" int NOT NULL,
          "responseBody" text NOT NULL,
          "status" varchar NOT NULL,
          "endpoint" varchar NOT NULL,
          "sentAt" timestamp NOT NULL,
          "createdAt" timestamp NOT NULL DEFAULT now()
        );
      `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Remove campos adicionados
        await queryRunner.query(`ALTER TABLE "invoices" DROP COLUMN "paidAt", DROP COLUMN "canceledAt", DROP COLUMN "cratedBy";`);
        await queryRunner.query(`ALTER TABLE "notifications" DROP COLUMN "channel", DROP COLUMN "status", DROP COLUMN "error", DROP COLUMN "retryCount", DROP COLUMN "sentAt";`);

        // Drop novas tabelas
        await queryRunner.query(`DROP TABLE "webhook_logs";`);
        await queryRunner.query(`DROP TABLE "webhook_endpoints";`);
    }

}
