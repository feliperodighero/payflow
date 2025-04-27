# Estágio de desenvolvimento - usado para instalar todas as dependências
FROM node:20-alpine AS development

# Cria diretório da aplicação
WORKDIR /app

# Copia arquivos de configuração
COPY package*.json ./
COPY tsconfig*.json ./
COPY nest-cli.json ./
COPY ormconfig.ts ./

# Instala as dependências
RUN npm ci

# Copia o restante do código
COPY . .

# Estágio de build - compila o TypeScript para JavaScript
# FROM development AS build

# # Compila o TypeScript
# RUN npm run build

# # Estágio de produção - apenas com o mínimo necessário
# FROM node:20-alpine AS production

# # Define variáveis de ambiente
# ARG NODE_ENV=production
# ENV NODE_ENV=${NODE_ENV}

# # Cria diretório da aplicação
# WORKDIR /app

# # Copia apenas os arquivos necessários para produção
# COPY --from=build /app/package*.json ./

# # Instala todas as dependências (incluindo devDependencies)
# RUN npm ci && npm cache clean --force

# # Copia os arquivos compilados
# COPY --from=build /app/dist ./dist

# # Usuário não-root para melhor segurança
# USER node

# Comando para iniciar a aplicação
CMD ["npx", "ts-node-dev", "--respawn", "src/main.ts"]
# CMD ["node", "dist/src/main"]

# Expõe a porta configurada no .env
EXPOSE 3000 