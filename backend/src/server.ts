import "reflect-metadata";
import { AppDataSource } from "./config/database";
import app from "./app";

const PORT = process.env.PORT || 3000;

AppDataSource.initialize()
    .then(() => {
        console.log("📦 Conectado ao banco de dados!");
        app.listen(PORT, () => console.log(`🚀 Servidor rodando na porta ${PORT}`));
    })
    .catch((error) => console.error("Erro ao conectar ao banco", error));