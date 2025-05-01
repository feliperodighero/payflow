import { MigrationInterface, QueryRunner } from "typeorm";

export class IncludeColumnsToInvoicesTable1745768491643 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "invoices"
            ADD "description" character varying,
            ADD "currency" character varying NOT NULL,
            ADD "externalInvoiceId" character varying,
            ADD "metadata" jsonb
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "invoices"
            DROP COLUMN "description",
            DROP COLUMN "currency",
            DROP COLUMN "externalInvoiceId",
            DROP COLUMN "metadata"
        `);
    }

}
