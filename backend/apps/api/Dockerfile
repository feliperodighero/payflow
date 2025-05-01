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

# Expõe a porta (ajuste se necessário)
EXPOSE 3000

# Pré-compila as libs uma vez para gerar .d.ts
# RUN npm run build:libs # Removido - pode ser feito fora ou no entrypoint

# Comando padrão para desenvolvimento com watch
# Usa -r tsconfig-paths/register para resolver aliases em runtime
CMD node --watch -r tsconfig-paths/register ./node_modules/.bin/nest start api --watch --preserveWatchOutput
# Alternativa (pode ser mais lenta): CMD ["nest", "start", "api", "--watch", "--debug"]

# --- Estágio de Build (Produção) ---
# Este estágio compila o TS para JS
FROM deps AS builder

WORKDIR /app

# Copia o restante do código fonte
COPY . .

# Compila o projeto usando tsc (via npm script)
RUN npm run build:libs
RUN npm run build:api

# Remove devDependencies após o build
RUN npm prune --production

# --- Estágio Final de Produção ---
# Esta é a imagem final otimizada, sem iniciar automaticamente
FROM node:20-alpine AS production

ENV NODE_ENV=production
WORKDIR /app

# Copia dependências de produção
COPY --from=builder /app/node_modules ./node_modules
# Copia TODA a pasta dist compilada (incluindo libs com entidades)
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json ./package.json

# Expõe a porta (ajuste se necessário)
EXPOSE 3000

# Executa o bundle da API diretamente com Node
CMD [ "node", "dist/apps/api/main.js" ]

# --- Comandos antigos comentados ---
# CMD ["sleep", "infinity"] # Mantém o container rodando sem iniciar a app
# CMD [ "nest", "start", "api" ] # Comando de produção node direto 