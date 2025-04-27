import { MigrationInterface, QueryRunner } from "typeorm";

export class IncludeColumnsToInvoicesTable1745768491643 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "invoices"
            ADD "currency" character varying NOT NULL,
            ADD "productId" character varying,
            ADD "externalInvoiceId" character varying NOT NULL,
            ADD "metadata" jsonb
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "invoices"
            DROP COLUMN "currency",
            DROP COLUMN "productId",
            DROP COLUMN "externalInvoiceId",
            DROP COLUMN "metadata"
        `);
    }

}
