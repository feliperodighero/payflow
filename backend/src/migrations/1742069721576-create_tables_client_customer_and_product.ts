import { MigrationInterface, QueryRunner, Table, TableForeignKey } from "typeorm";

export class CreateInitialEntities1742069342237 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        // Criar tabela Client
        await queryRunner.createTable(
            new Table({
                name: 'client',
                columns: [
                    {
                        name: 'id',
                        type: 'uuid',
                        isPrimary: true,
                        default: 'uuid_generate_v4()',
                    },
                    {
                        name: 'name',
                        type: 'varchar',
                        isNullable: false,
                    },
                    {
                        name: 'email',
                        type: 'varchar',
                        isNullable: false,
                    },
                    {
                        name: 'phone',
                        type: 'varchar',
                        isNullable: false,
                    },
                    {
                        name: 'document',
                        type: 'varchar',
                        isNullable: false,
                    },
                    {
                        name: 'country',
                        type: 'varchar',
                        length: '2',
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
                ],
                uniques: [
                    {
                        columnNames: ['email'],
                    },
                    {
                        columnNames: ['document'],
                    },
                ],
            })
        );

        // Criar tabela Customer
        await queryRunner.createTable(
            new Table({
                name: 'customer',
                columns: [
                    {
                        name: 'id',
                        type: 'uuid',
                        isPrimary: true,
                        default: 'uuid_generate_v4()',
                    },
                    {
                        name: 'name',
                        type: 'varchar',
                        isNullable: false,
                    },
                    {
                        name: 'email',
                        type: 'varchar',
                        isNullable: false,
                    },
                    {
                        name: 'phone',
                        type: 'varchar',
                        isNullable: false,
                    },
                    {
                        name: 'document',
                        type: 'varchar',
                        isNullable: false,
                    },
                    {
                        name: 'clientId',
                        type: 'uuid',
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
                ],
                uniques: [
                    {
                        columnNames: ['email'],
                    },
                    {
                        columnNames: ['document'],
                    },
                ],
            })
        );

        // Criar tabela Product
        await queryRunner.createTable(
            new Table({
                name: 'product',
                columns: [
                    {
                        name: 'id',
                        type: 'uuid',
                        isPrimary: true,
                        default: 'uuid_generate_v4()',
                    },
                    {
                        name: 'name',
                        type: 'varchar',
                        isNullable: false,
                    },
                    {
                        name: 'description',
                        type: 'text',
                        isNullable: false,
                    },
                    {
                        name: 'price',
                        type: 'numeric',
                        isNullable: false,
                    },
                    {
                        name: 'billingCycle',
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
                ],
            })
        );

        // FK para customer (clientId)
        await queryRunner.createForeignKey(
            'customer',
            new TableForeignKey({
                columnNames: ['clientId'],
                referencedColumnNames: ['id'],
                referencedTableName: 'client',
                onDelete: 'CASCADE',
            })
        );

        // FK para product (clientId)
        await queryRunner.createForeignKey(
            'product',
            new TableForeignKey({
                columnNames: ['clientId'],
                referencedColumnNames: ['id'],
                referencedTableName: 'client',
                onDelete: 'CASCADE',
            })
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Remover as chaves estrangeiras
        const customerTable = await queryRunner.getTable('customer');
        if (customerTable) {
            const customerForeignKey = customerTable.foreignKeys.find(fk => fk.columnNames.indexOf('clientId') !== -1);
            if (customerForeignKey) {
                await queryRunner.dropForeignKey('customer', customerForeignKey);
            }
        }

        const productTable = await queryRunner.getTable('product');
        if (productTable) {
            const productForeignKey = productTable.foreignKeys.find(fk => fk.columnNames.indexOf('clientId') !== -1);
            if (productForeignKey) {
                await queryRunner.dropForeignKey('product', productForeignKey);
            }
        }

        // Remover as tabelas
        await queryRunner.dropTable('product');
        await queryRunner.dropTable('customer');
        await queryRunner.dropTable('client');
    }
}