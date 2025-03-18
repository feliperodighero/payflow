import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    OneToMany
} from "typeorm";
import { Client } from "./client.entity";
import { Customer } from "./customer.entity";
import { Product } from "./product.entity";
import { Invoice } from "./invoice.entity";

@Entity("subscriptions")
export class Subscription {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column()
    startDate: Date;

    @Column()
    expiresAt: Date;

    @Column()
    paymentMethod: string; // 'cartao', 'boleto', 'pix'

    @Column()
    status: string; // 'active', 'canceled', 'overdue'

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    // Relacionamento com Client (N Subscriptions → 1 Client)
    @ManyToOne(() => Client, (client) => client.subscriptions, { onDelete: "CASCADE" })
    client: Client;

    // Relacionamento com Customer (N Subscriptions → 1 Customer)
    @ManyToOne(() => Customer, (customer) => customer.subscriptions, { onDelete: "CASCADE" })
    customer: Customer;

    // Relacionamento com Product (N Subscriptions → 1 Product)
    @ManyToOne(() => Product, (product) => product.subscription, { onDelete: "CASCADE" })
    product: Product;

    // Relacionamento com Invoices (1 Subscriptions → N Invoices)
    @OneToMany(() => Invoice, (invoice) => invoice.client)
    invoices: Invoice[];
}