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

@Entity("clients")
export class Client {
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

    // Relacionamento com Customers (1 Cliente → N Customers)
    @OneToMany(() => Customer, (customer) => customer.client)
    customers: Customer[];

    // Relacionamento com Products (1 Cliente → N Products)
    @OneToMany(() => Product, (product) => product.client)
    products: Product[];

    // Relacionamento com Subscriptions (1 Cliente → N Subscriptions)
    @OneToMany(() => Subscription, (subscription) => subscription.client)
    subscriptions: Subscription[];

    // Relacionamento com Invoices (1 Client → N Invoices)
    @OneToMany(() => Invoice, (invoice) => invoice.client)
    invoices: Invoice[];
}