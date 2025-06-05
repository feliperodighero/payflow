import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne } from 'typeorm';
import { Organization } from './organization.entity';
import { Customer } from './customer.entity';
import { Subscription } from './subscription.entity';

@Entity('notifications')
export class Notification {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Organization, (organization) => organization.invoices)
    organization: Organization;

    @ManyToOne(() => Customer, (customer) => customer.id)
    customer: Customer;

    @ManyToOne(() => Subscription, (subscription) => subscription.id, { nullable: true })
    subscription: Subscription | null;

    @Column({ nullable: true })
    message: string;

    @Column()
    type: string;

    @Column({ default: 'email' })
    channel: string;

    @Column({ default: 'scheduled' })
    status: string;

    @Column({ nullable: true })
    error: string;

    @Column({ default: 0 })
    retryCount: number;

    @Column('date', { nullable: true })
    scheduleAt: Date | null;

    @Column('date', { nullable: true })
    sentAt: Date | null;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}