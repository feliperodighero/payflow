import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
// https://vitejs.dev/config/
export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "./src"),
        },
    },
    server: {
        host: true, // Isso permite acessar de fora do contêiner
        port: 5173,
        // Configura o proxy para o backend
        proxy: {
            "/api": {
                target: "http://backend:3000",
                changeOrigin: true,
            },
        },
    },
});
