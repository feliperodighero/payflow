# Estágio de desenvolvimento - usado para instalação de dependências e desenvolvimento
FROM node:20-alpine AS development

# Diretório de trabalho
WORKDIR /app

# Copia arquivos de configuração
COPY package*.json ./
COPY tsconfig*.json ./
COPY vite.config.ts ./
COPY postcss.config.js ./
COPY tailwind.config.js ./
COPY components.json ./
COPY eslint.config.js ./
COPY index.html ./

# Instala dependências
RUN npm ci

# Copia o restante dos arquivos
COPY . .

# Expõe a porta usada pelo Vite em modo de desenvolvimento
EXPOSE 5173

# Comando para iniciar o servidor de desenvolvimento
CMD ["npm", "run", "dev"]

# Estágio de build - compila o aplicativo para produção
FROM development AS build

# Constrói o aplicativo
RUN npm run build

# Estágio de produção - servidor web leve para servir o aplicativo
FROM nginx:alpine AS production

# Copia os arquivos de build do estágio anterior
COPY --from=build /app/dist /usr/share/nginx/html

# Copia uma configuração personalizada do Nginx
COPY ./nginx.conf /etc/nginx/conf.d/default.conf

# Expõe a porta 80
EXPOSE 80

# Inicia o Nginx
CMD ["nginx", "-g", "daemon off;"] 