import { MigrationInterface, QueryRunner } from "typeorm";

export class AlterDocumentsTable1743289600761 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE "organizations" 
             RENAME COLUMN "docType" TO "taxIdType"`
        );

        await queryRunner.query(
            `ALTER TABLE "organizations" 
             RENAME COLUMN "document" TO "taxId"`
        );

        await queryRunner.query(
            `ALTER TABLE "customers" 
             RENAME COLUMN "docType" TO "taxIdType"`
        );

        await queryRunner.query(
            `ALTER TABLE "customers" 
             RENAME COLUMN "document" TO "taxId"`
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {

    }

}
