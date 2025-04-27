import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne } from 'typeorm';
import { Organization } from './organization.entity';
import { Customer } from './customer.entity';
import { Subscription } from './subscription.entity';

@Entity()
export class Notification {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Organization, (organization) => organization.invoices)
    organization: Organization;

    @ManyToOne(() => Customer, (customer) => customer.id)
    customer: Customer;

    @ManyToOne(() => Subscription, (subscription) => subscription.id, { nullable: true })
    subscription: Subscription | null;

    @Column()
    message: string;

    @Column()
    type: string;

    @Column('date', { nullable: true })
    scheduleAt: Date | null;

    @Column('date', { nullable: true })
    sentAt: Date | null;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}