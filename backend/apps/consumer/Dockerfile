# --- Estágio de Dependências Base ---
FROM node:20-alpine AS deps

WORKDIR /app

# Copia apenas arquivos de dependência
COPY package.json package-lock.json* ./

# Instala todas as dependências (dev e prod)
RUN npm ci

# --- Estágio de Desenvolvimento (Leve) ---
# Este estágio usa o código fonte e ts-node-dev
FROM deps AS development

WORKDIR /app

# Copia o restante do código fonte (necessário para ts-node)
COPY . .

# Não precisa expor porta para consumer (geralmente)

# Pré-compila as libs uma vez para gerar .d.ts
# RUN npm run build:libs # Removido - pode ser feito fora ou no entrypoint

# Comando padrão para desenvolvimento com watch
# Usa -r tsconfig-paths/register para resolver aliases em runtime
CMD node --watch -r tsconfig-paths/register ./node_modules/.bin/nest start consumer --watch --preserveWatchOutput
# Alternativa (pode ser mais lenta): CMD ["nest", "start", "consumer", "--watch", "--debug"]

# --- Estágio de Build (Produção) ---
# Este estágio compila o TS para JS
FROM deps AS builder

WORKDIR /app

# Copia o restante do código fonte
COPY . .

# Compila o projeto usando tsc (via npm script)
RUN npm run build:libs
RUN npm run build:consumer

# Remove devDependencies após o build
RUN npm prune --production

# --- Estágio Final de Produção ---
# Esta é a imagem final otimizada, sem iniciar automaticamente
FROM node:20-alpine AS production

ENV NODE_ENV=production
WORKDIR /app

# Copia dependências de produção
COPY --from=builder /app/node_modules ./node_modules
# Copia TODA a pasta dist compilada (incluindo libs)
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json ./package.json

# Executa o bundle do Consumer diretamente com Node
CMD [ "node", "dist/apps/consumer/main.js" ]

# --- Comandos antigos comentados ---
# CMD ["sleep", "infinity"]
# CMD [ "nest", "start", "consumer" ] 