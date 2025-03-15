import { MigrationInterface, QueryRunner, Table, TableForeignKey } from "typeorm";

export class CreateInvoiceAndSubscriptionEntities1742069342238 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        // Criar tabela Subscription
        await queryRunner.createTable(
            new Table({
                name: 'subscription',
                columns: [
                    {
                        name: 'id',
                        type: 'uuid',
                        isPrimary: true,
                        default: 'uuid_generate_v4()',
                    },
                    {
                        name: 'startDate',
                        type: 'date',
                        isNullable: false,
                    },
                    {
                        name: 'expiresAt',
                        type: 'date',
                        isNullable: false,
                    },
                    {
                        name: 'status',
                        type: 'varchar',
                        isNullable: false,
                    },
                    {
                        name: 'createdAt',
                        type: 'timestamp',
                        default: 'now()',
                    },
                    {
                        name: 'updatedAt',
                        type: 'timestamp',
                        default: 'now()',
                    },
                    {
                        name: 'clientId',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'customerId',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'productId',
                        type: 'uuid',
                        isNullable: false,
                    },
                ],
            })
        );

        // Criar tabela Invoice
        await queryRunner.createTable(
            new Table({
                name: 'invoice',
                columns: [
                    {
                        name: 'id',
                        type: 'uuid',
                        isPrimary: true,
                        default: 'uuid_generate_v4()',
                    },
                    {
                        name: 'amount',
                        type: 'numeric',
                        isNullable: false,
                    },
                    {
                        name: 'dueDate',
                        type: 'date',
                        isNullable: false,
                    },
                    {
                        name: 'status',
                        type: 'varchar',
                        isNullable: false,
                    },
                    {
                        name: 'paymentMethod',
                        type: 'varchar',
                        isNullable: false,
                    },
                    {
                        name: 'gatewayReference',
                        type: 'varchar',
                        isNullable: true,
                    },
                    {
                        name: 'createdAt',
                        type: 'timestamp',
                        default: 'now()',
                    },
                    {
                        name: 'updatedAt',
                        type: 'timestamp',
                        default: 'now()',
                    },
                    {
                        name: 'clientId',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'customerId',
                        type: 'uuid',
                        isNullable: false,
                    },
                    {
                        name: 'subscriptionId',
                        type: 'uuid',
                        isNullable: false,
                    },
                ],
            })
        );

        // Criar chaves estrangeiras

        // FK para subscription (clientId)
        await queryRunner.createForeignKey(
            'subscription',
            new TableForeignKey({
                columnNames: ['clientId'],
                referencedColumnNames: ['id'],
                referencedTableName: 'client',
                onDelete: 'CASCADE',
            })
        );

        // FK para subscription (customerId)
        await queryRunner.createForeignKey(
            'subscription',
            new TableForeignKey({
                columnNames: ['customerId'],
                referencedColumnNames: ['id'],
                referencedTableName: 'customer',
                onDelete: 'CASCADE',
            })
        );

        // FK para subscription (productId)
        await queryRunner.createForeignKey(
            'subscription',
            new TableForeignKey({
                columnNames: ['productId'],
                referencedColumnNames: ['id'],
                referencedTableName: 'product',
                onDelete: 'CASCADE',
            })
        );

        // FK para invoice (clientId)
        await queryRunner.createForeignKey(
            'invoice',
            new TableForeignKey({
                columnNames: ['clientId'],
                referencedColumnNames: ['id'],
                referencedTableName: 'client',
                onDelete: 'CASCADE',
            })
        );

        // FK para invoice (customerId)
        await queryRunner.createForeignKey(
            'invoice',
            new TableForeignKey({
                columnNames: ['customerId'],
                referencedColumnNames: ['id'],
                referencedTableName: 'customer',
                onDelete: 'CASCADE',
            })
        );

        // FK para invoice (subscriptionId)
        await queryRunner.createForeignKey(
            'invoice',
            new TableForeignKey({
                columnNames: ['subscriptionId'],
                referencedColumnNames: ['id'],
                referencedTableName: 'subscription',
                onDelete: 'CASCADE',
            })
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Remover as chaves estrangeiras
        const subscriptionTable = await queryRunner.getTable('subscription');
        if (subscriptionTable) {
            const subscriptionForeignKeys = subscriptionTable.foreignKeys.filter(fk =>
                fk.columnNames.some(col => ['clientId', 'customerId', 'productId'].includes(col))
            );
            for (const fk of subscriptionForeignKeys) {
                await queryRunner.dropForeignKey('subscription', fk);
            }
        }

        const invoiceTable = await queryRunner.getTable('invoice');
        if (invoiceTable) {
            const invoiceForeignKeys = invoiceTable.foreignKeys.filter(fk =>
                fk.columnNames.some(col => ['clientId', 'customerId', 'subscriptionId'].includes(col))
            );
            for (const fk of invoiceForeignKeys) {
                await queryRunner.dropForeignKey('invoice', fk);
            }
        }

        // Remover as tabelas
        await queryRunner.dropTable('invoice');
        await queryRunner.dropTable('subscription');
    }
}