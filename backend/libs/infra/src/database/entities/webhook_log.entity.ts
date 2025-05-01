import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Organization } from "./organization.entity";

@Entity("webhook_logs")
export class WebhookLog {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Organization, (organization) => organization.webhookLogs)
    organization: Organization;

    @Column()
    eventType: string;

    @Column('json')
    payload: any;

    @Column()
    responseCode: number;

    @Column('text')
    responseBody: string;

    @Column()
    status: string;

    @Column()
    endpoint: string;

    @Column()
    sentAt: Date;

    @CreateDateColumn()
    createdAt: Date;
} 