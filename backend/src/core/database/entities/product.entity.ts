import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    OneToMany,
} from "typeorm";
import { Organization } from "./organization.entity";
import { Invoice } from "./invoice.entity";

@Entity("products")
export class Product {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column()
    name: string;

    @Column({ type: "text", nullable: true })
    description: string;

    @Column({ type: "decimal", precision: 10, scale: 2 })
    price: number;

    @Column()
    gateway: string;

    @Column()
    currency: string; // 'BRL', 'USD', 'EUR'

    @Column()
    paymentMethod: string; // 'cartao', 'boleto', 'pix'

    @Column()
    billingCycle: string; // 'monthly', 'yearly', 'one-time'

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    // Relacionamento com Organization (N Products → 1 Organization)
    @ManyToOne(() => Organization, (organization) => organization.products, { onDelete: "CASCADE" })
    organization: Organization;

    // Relacionamento com Organization (1 Products → N Subscriptions)
    @OneToMany(() => Organization, (organization) => organization.products, { onDelete: "CASCADE" })
    subscription: Organization;

    @OneToMany(() => Invoice, (invoice) => invoice.product, { onDelete: "SET NULL", nullable: true })
    invoices: Invoice[];
}