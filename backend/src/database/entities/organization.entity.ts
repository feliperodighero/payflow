import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    OneToMany,
} from "typeorm";
import { Customer } from "./customer.entity";
import { Product } from "./product.entity";
import { Subscription } from "./subscription.entity";
import { Invoice } from "./invoice.entity";

@Entity("organizations")
export class Organization {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column()
    name: string;

    @Column({ unique: true })
    email: string;

    @Column({ nullable: true })
    phone: string;

    @Column()
    docType: string; // 'cnpj', 'ein', 'vat'

    @Column({ unique: true })
    document: string;

    @Column({ length: 2 })
    country: string;

    @Column({ default: "active" })
    status: string; // 'active', 'inactive', 'suspended'

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    // Relacionamento com Customers (1 Organizatione → N Customers)
    @OneToMany(() => Customer, (customer) => customer.organization)
    customers: Customer[];

    // Relacionamento com Products (1 Organizatione → N Products)
    @OneToMany(() => Product, (product) => product.organization)
    products: Product[];

    // Relacionamento com Subscriptions (1 Organizatione → N Subscriptions)
    @OneToMany(() => Subscription, (subscription) => subscription.organization)
    subscriptions: Subscription[];

    // Relacionamento com Invoices (1 Organization → N Invoices)
    @OneToMany(() => Invoice, (invoice) => invoice.organization)
    invoices: Invoice[];
}