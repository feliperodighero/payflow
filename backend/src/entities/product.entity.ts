import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    OneToMany,
} from "typeorm";
import { Client } from "./client.entity";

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

    // Relacionamento com Client (N Products → 1 Client)
    @ManyToOne(() => Client, (client) => client.products, { onDelete: "CASCADE" })
    client: Client;

    // Relacionamento com Client (1 Products → N Subscriptions)
    @OneToMany(() => Client, (client) => client.products, { onDelete: "CASCADE" })
    subscription: Client;
}