# PayFlow - Docker Setup

Configuração Docker para executar a aplicação PayFlow completa com frontend, backend e banco de dados.

## Requisitos

- Docker
- Docker Compose

## Estrutura do Projeto

- `frontend/`: Aplicação React com Vite
- `backend/`: API NestJS
- `postgres`: Banco de dados PostgreSQL

## Arquivos de Configuração

- `docker-compose.yml`: Configuração para ambiente de desenvolvimento
- `docker-compose.prod.yml`: Configuração otimizada para produção
- `frontend/Dockerfile`: Multi-estágio para construção do frontend
- `backend/Dockerfile`: Multi-estágio para construção do backend
- `.env`: Variáveis de ambiente (crie a partir do .env.example)

## Como Executar

### Ambiente de Desenvolvimento

```bash
# Copiar o arquivo de exemplo de variáveis de ambiente
cp .env.example .env

# Iniciar os containers
npm run docker:dev
# ou
docker-compose up -d
```

### Ambiente de Produção

```bash
# Iniciar os containers em modo de produção
npm run docker:prod
# ou
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

## Acessando as Aplicações

- **Frontend**: http://localhost:5173 (desenvolvimento) ou http://localhost (produção)
- **Backend API**: http://localhost:3000
- **Banco de dados**: localhost:5432 (exposto apenas em desenvolvimento)

## Comandos Úteis

```bash
# Visualizar logs
npm run docker:logs
# ou
docker-compose logs -f

# Parar os containers
npm run docker:down
# ou
docker-compose down

# Reconstruir imagens
npm run docker:build
# ou
docker-compose build

# Listar containers em execução
npm run docker:ps
# ou
docker-compose ps

# Reiniciar containers
npm run docker:restart
# ou
docker-compose restart

# Limpar tudo (remove volumes, networks e imagens)
npm run docker:clean
# ou
docker-compose down -v --rmi all
```

## Configuração

Para personalizar as configurações, edite o arquivo `.env` com as variáveis desejadas.

## Comunicação entre Serviços

O frontend se comunica com o backend por meio de:

1. **Desenvolvimento**: Proxy configurado no Vite (vite.config.ts)
2. **Produção**: Proxy reverso configurado no Nginx (nginx.conf)

Todas as requisições feitas para `/api/*` são encaminhadas para o backend.
