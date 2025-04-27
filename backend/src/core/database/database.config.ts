import { DataSourceOptions } from 'typeorm';
import * as dotenv from 'dotenv';

dotenv.config();

const isSupabase = process.env.USE_SUPABASE === 'true';

export const databaseConfig: DataSourceOptions = {
    type: 'postgres',
    host: isSupabase ? process.env.SUPABASE_HOST : process.env.DB_HOST,
    port: Number(isSupabase ? process.env.SUPABASE_PORT : process.env.DB_PORT),
    username: isSupabase ? process.env.SUPABASE_USER : process.env.DB_USER,
    password: isSupabase ? process.env.SUPABASE_PASS : process.env.DB_PASS,
    database: isSupabase ? process.env.SUPABASE_NAME : process.env.DB_NAME,
    entities: [__dirname + '/entities/*.entity.{ts,js}'],
    migrations: [__dirname + '/migrations/*.{ts,js}'],
    synchronize: false,
    logging: true,
};
