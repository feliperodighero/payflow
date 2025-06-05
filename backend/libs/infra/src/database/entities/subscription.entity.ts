import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    OneToMany
} from "typeorm";
import { Organization } from "./organization.entity";
import { Customer } from "./customer.entity";
import { Product } from "./product.entity";
import { Invoice } from "./invoice.entity";

@Entity("subscriptions")
export class Subscription {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column({ nullable: true })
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

    // Relacionamento com Organization (N Subscriptions → 1 Organization)
    @ManyToOne(() => Organization, (organization) => organization.subscriptions, { onDelete: "CASCADE" })
    organization: Organization;

    // Relacionamento com Customer (N Subscriptions → 1 Customer)
    @ManyToOne(() => Customer, (customer) => customer.subscriptions, { onDelete: "CASCADE" })
    customer: Customer;

    // Relacionamento com Product (N Subscriptions → 1 Product)
    @ManyToOne(() => Product, (product) => product.subscription, { onDelete: "CASCADE" })
    product: Product;

    // Relacionamento com Invoices (1 Subscriptions → N Invoices)
    @OneToMany(() => Invoice, (invoice) => invoice.organization)
    invoices: Invoice[];
}