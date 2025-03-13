export interface Client {
    id?: string;
    name: string;
    email: string;
    document: string;
    phone?: string;
    country: string;
    created_at?: Date;
    updated_at?: Date;
}