# Docker Setup para Backend NestJS

Este documento descreve como executar o projeto usando Docker.

## Requisitos

- Docker
- Docker Compose

## Executando o Projeto

### Desenvolvimento

Para iniciar o ambiente de desenvolvimento:

```bash
npm run docker:dev
```

Ou manualmente:

```bash
docker-compose up -d
```

### Produção

Para iniciar o ambiente de produção:

```bash
npm run docker:prod
```

Ou manualmente:

```bash
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

### Comandos úteis

- **Parar os containers**: `npm run docker:down` ou `docker-compose down`
- **Ver logs**: `npm run docker:logs` ou `docker-compose logs -f`
- **Reconstruir imagens**: `docker-compose build` ou `docker-compose -f docker-compose.yml -f docker-compose.prod.yml build`

## Estrutura Docker

O projeto utiliza uma configuração Docker otimizada:

- **Multi-stage builds**: Reduz o tamanho da imagem final
- **Volumes para desenvolvimento**: Permite editar código com hot-reload
- **Healthchecks**: Garante que todos os serviços estejam funcionando corretamente
- **Configurações específicas para ambiente**: Desenvolvimento e produção

## Variáveis de Ambiente

O Docker Compose utiliza as seguintes variáveis de ambiente:

| Variável | Descrição              | Valor Padrão |
| -------- | ---------------------- | ------------ |
| DB_USER  | Usuário PostgreSQL     | postgres     |
| DB_PASS  | Senha PostgreSQL       | 123123123    |
| DB_NAME  | Nome do banco de dados | dev          |
| DB_PORT  | Porta PostgreSQL       | 5432         |
| PORT     | Porta da aplicação     | 3000         |
| NODE_ENV | Ambiente Node.js       | development  |

## Personalização

Para personalizar a configuração, crie ou edite o arquivo `.env` na raiz do projeto.
