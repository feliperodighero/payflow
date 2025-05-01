import { Column, CreateDateColumn, Entity, ManyToOne, OneToMany, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { Organization } from "./organization.entity";

@Entity("webhook_endpoints")
export class WebhookEndpoint {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Organization, (organization) => organization.webhookEndpoints)
    organization: Organization;

    @Column()
    url: string;

    @Column()
    secret: string;

    @Column({ default: true })
    active: boolean;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}