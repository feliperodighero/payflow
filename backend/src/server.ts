import express from 'express';
import dotenv from 'dotenv';
import routes from "./routes";
import db from './database/connection';

dotenv.config();

const app = express();
app.use(express.json());

app.use("/api", routes);

app.get('/', (req, res) => {
    res.send('Motor de Cobranças rodando 🚀');
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, async () => {
    console.log(`Servidor rodando na porta ${PORT}`);

    try {
        await db.raw<string>('SELECT 1');
        console.log('Connected to database ✅');
    } catch (error) {
        console.error('Database connection failed:', error);
    }
});