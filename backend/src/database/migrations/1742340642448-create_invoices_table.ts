import { MigrationInterface, QueryRunner, Table, TableForeignKey } from "typeorm";

export class CreateInvoicesTable1710456000000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(
            new Table({
                name: "invoices",
                columns: [
                    {
                        name: "id",
                        type: "uuid",
                        isPrimary: true,
                        generationStrategy: "uuid",
                        default: "uuid_generate_v4()",
                    },
                    {
                        name: "organizationId",
                        type: "uuid",
                        isNullable: false,
                    },
                    {
                        name: "customerId",
                        type: "uuid",
                        isNullable: false,
                    },
                    {
                        name: "subscriptionId",
                        type: "uuid",
                        isNullable: true,
                    },
                    {
                        name: "amount",
                        type: "decimal",
                        precision: 10,
                        scale: 2,
                        isNullable: false,
                    },
                    {
                        name: "dueDate",
                        type: "date",
                        isNullable: false,
                    },
                    {
                        name: "status",
                        type: "varchar",
                        isNullable: false,
                        comment: "pending, paid, overdue, canceled",
                    },
                    {
                        name: "paymentMethod",
                        type: "varchar",
                        isNullable: false,
                        comment: "boleto, pix, cartão",
                    },
                    {
                        name: "gatewayReference",
                        type: "varchar",
                        isNullable: true,
                    },
                    {
                        name: "createdAt",
                        type: "timestamp",
                        default: "CURRENT_TIMESTAMP",
                    },
                    {
                        name: "updatedAt",
                        type: "timestamp",
                        default: "CURRENT_TIMESTAMP",
                        onUpdate: "CURRENT_TIMESTAMP",
                    },
                ],
            })
        );

        // Criando chaves estrangeiras
        await queryRunner.createForeignKey(
            "invoices",
            new TableForeignKey({
                columnNames: ["organizationId"],
                referencedColumnNames: ["id"],
                referencedTableName: "organizations",
                onDelete: "CASCADE",
            })
        );

        await queryRunner.createForeignKey(
            "invoices",
            new TableForeignKey({
                columnNames: ["customerId"],
                referencedColumnNames: ["id"],
                referencedTableName: "customers",
                onDelete: "CASCADE",
            })
        );

        await queryRunner.createForeignKey(
            "invoices",
            new TableForeignKey({
                columnNames: ["subscriptionId"],
                referencedColumnNames: ["id"],
                referencedTableName: "subscriptions",
                onDelete: "SET NULL",
            })
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable("invoices");
    }
}