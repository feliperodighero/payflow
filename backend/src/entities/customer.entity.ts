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
import { Subscription } from "./subscription.entity";
import { Invoice } from "./invoice.entity";

@Entity("customers")
export class Customer {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column()
    name: string;

    @Column({ unique: true })
    email: string;

    @Column({ nullable: true })
    phone: string;

    @Column({ length: 2 })
    country: string;

    @Column()
    docType: string; // 'cnpj', 'cpf', 'passport'

    @Column({ unique: true })
    document: string;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @ManyToOne(() => Client, (client) => client.customers, { onDelete: "CASCADE" })
    client: Client;

    @OneToMany(() => Subscription, (subscription) => subscription.customer)
    subscriptions: Subscription[];

    // Relacionamento com Invoices (1 Customer → N Invoices)
    @OneToMany(() => Invoice, (invoice) => invoice.client)
    invoices: Invoice[];
}