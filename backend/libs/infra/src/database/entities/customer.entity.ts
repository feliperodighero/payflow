import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    OneToMany,
    Unique,
    JoinColumn
} from "typeorm";
import { Organization } from "./organization.entity";
import { Subscription } from "./subscription.entity";
import { Invoice } from "./invoice.entity";

@Entity("customers")
@Unique(['email', 'organizationId'])
@Unique(['taxId', 'organizationId'])
export class Customer {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column()
    name: string;

    @Column()
    email: string;

    @Column({ nullable: true })
    phone: string;

    @Column({ length: 2 })
    country: string;

    @Column()
    taxIdType: string; // 'cnpj', 'cpf', 'passport'

    @Column()
    taxId: string;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @Column()
    organizationId: string;

    @ManyToOne(() => Organization, (organization) => organization.customers, { onDelete: "CASCADE" })
    @JoinColumn({ name: 'organizationId' })
    organization: Organization;

    @OneToMany(() => Subscription, (subscription) => subscription.customer)
    subscriptions: Subscription[];

    // Relacionamento com Invoices (1 Customer → N Invoices)
    @OneToMany(() => Invoice, (invoice) => invoice.organization)
    invoices: Invoice[];
}