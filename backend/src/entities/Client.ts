// src/entities/Client.ts
import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    DeleteDateColumn
} from "typeorm";

@Entity("clients")
export class Client {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column({ length: 100, nullable: false })
    name!: string;

    @Column({ length: 255, nullable: false, unique: true })
    email!: string;

    @Column({ length: 20, nullable: false, unique: true })
    document!: string;

    @Column({ length: 20, nullable: true })
    phone: string | undefined;

    @Column({ nullable: true })
    country: string | undefined;

    @Column({ default: true })
    isActive: boolean = true;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;

    @DeleteDateColumn({ nullable: true })
    deletedAt!: Date | null;
}