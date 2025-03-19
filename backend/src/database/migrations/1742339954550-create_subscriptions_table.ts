import { MigrationInterface, QueryRunner, Table, TableForeignKey } from "typeorm";

export class CreateSubscriptionsTable1710453000000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(
            new Table({
                name: "subscriptions",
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
                        name: "productId",
                        type: "uuid",
                        isNullable: false,
                    },
                    {
                        name: "startDate",
                        type: "date",
                        isNullable: false,
                    },
                    {
                        name: "expiresAt",
                        type: "date",
                        isNullable: false,
                    },
                    {
                        name: "paymentMethod",
                        type: "varchar",
                        isNullable: false,
                        comment: "cartao, boleto, pix",
                    },
                    {
                        name: "status",
                        type: "varchar",
                        isNullable: false,
                        comment: "active, canceled, overdue",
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
            "subscriptions",
            new TableForeignKey({
                columnNames: ["organizationId"],
                referencedColumnNames: ["id"],
                referencedTableName: "organizations",
                onDelete: "CASCADE",
            })
        );

        await queryRunner.createForeignKey(
            "subscriptions",
            new TableForeignKey({
                columnNames: ["customerId"],
                referencedColumnNames: ["id"],
                referencedTableName: "customers",
                onDelete: "CASCADE",
            })
        );

        await queryRunner.createForeignKey(
            "subscriptions",
            new TableForeignKey({
                columnNames: ["productId"],
                referencedColumnNames: ["id"],
                referencedTableName: "products",
                onDelete: "CASCADE",
            })
        );

        // Criando a chave estrangeira para Subscription
        await queryRunner.createForeignKey(
            "customers",
            new TableForeignKey({
                columnNames: ["subscriptionId"],
                referencedColumnNames: ["id"],
                referencedTableName: "subscriptions",
                onDelete: "CASCADE",
            })
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable("subscriptions");
    }
}