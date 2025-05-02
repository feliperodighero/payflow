import { MigrationInterface, QueryRunner, Table, TableForeignKey } from "typeorm";

export class CreateNotificationsTable1742408133935 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(new Table({
            name: "notifications",
            columns: [
                { name: "id", type: "uuid", isPrimary: true, generationStrategy: "uuid", default: "uuid_generate_v4()" },
                { name: "organizationId", type: "uuid" },
                { name: "customerId", type: "uuid" },
                { name: "subscriptionId", type: "uuid", isNullable: true },
                { name: "message", type: "varchar", length: "255" },
                { name: "type", type: "varchar" },
                { name: "scheduleAt", type: "date" },
                { name: "sentAt", type: "date", isNullable: true },
                { name: "createdAt", type: "timestamp", default: "now()" },
                { name: "updatedAt", type: "timestamp", default: "now()" }
            ]
        }));

        await queryRunner.createForeignKeys("notifications", [
            new TableForeignKey({
                columnNames: ["organizationId"],
                referencedTableName: "organizations",
                referencedColumnNames: ["id"],
                onDelete: "CASCADE",
            }),
            new TableForeignKey({
                columnNames: ["customerId"],
                referencedTableName: "customers",
                referencedColumnNames: ["id"],
                onDelete: "CASCADE",
            }),
            new TableForeignKey({
                columnNames: ["subscriptionId"],
                referencedTableName: "subscriptions",
                referencedColumnNames: ["id"],
                onDelete: "SET NULL",
            }),
        ]);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable("notifications");
    }
}