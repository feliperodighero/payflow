import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Customer } from './customer.entity';
import { Product } from './product.entity';
import { Subscription } from './subscription.entity';
import { Invoice } from './invoice.entity';

@Entity()
export class Client {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    name: string;

    @Column({ unique: true })
    email: string;

    @Column()
    phone: string;

    @Column({ unique: true })
    document: string;

    @Column({ length: 2 })
    country: string;

    @Column()
    status: string;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @OneToMany(() => Customer, (customer) => customer.client)
    customers: Customer[];

    @OneToMany(() => Product, (product) => product.client)
    products: Product[];

    @OneToMany(() => Subscription, (subscription) => subscription.client)
    subscriptions: Subscription[];

    @OneToMany(() => Invoice, (invoice) => invoice.client)
    invoices: Invoice[];
}