import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne } from 'typeorm';
import { Client } from './client.entity';
import { Customer } from './customer.entity';
import { Subscription } from './subscription.entity';

@Entity()
export class Invoice {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Client, (client) => client.invoices)
    client: Client;

    @ManyToOne(() => Customer, (customer) => customer.id)
    customer: Customer;

    @ManyToOne(() => Subscription, (subscription) => subscription.id, { nullable: true })
    subscription: Subscription | null;

    @Column('decimal')
    amount: number;

    @Column('date')
    dueDate: Date;

    @Column()
    status: string;

    @Column()
    paymentMethod: string;

    @Column({ nullable: true })
    gatewayReference: string;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}