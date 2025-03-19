import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
} from "typeorm";
import { Organization } from "./organization.entity";
import { Customer } from "./customer.entity";
import { Subscription } from "./subscription.entity";

@Entity("invoices")
export class Invoice {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column("decimal", { precision: 10, scale: 2 })
    amount: number;

    @Column()
    dueDate: Date;

    @Column()
    status: string; // 'pending', 'paid', 'overdue', 'canceled'

    @Column()
    paymentMethod: string; // 'boleto', 'pix', 'cartão'

    @Column({ nullable: true })
    gatewayReference?: string;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    // Relacionamento com Organization (N Invoices → 1 Organization)
    @ManyToOne(() => Organization, (organization) => organization.invoices, { onDelete: "CASCADE" })
    organization: Organization;

    // Relacionamento com Customer (N Invoices → 1 Customer)
    @ManyToOne(() => Customer, (customer) => customer.invoices, { onDelete: "CASCADE" })
    customer: Customer;

    // Relacionamento com Subscription (opcional) (N Invoices → 1 Subscription)
    @ManyToOne(() => Subscription, (subscription) => subscription.invoices, { onDelete: "SET NULL", nullable: true })
    subscription?: Subscription;
}