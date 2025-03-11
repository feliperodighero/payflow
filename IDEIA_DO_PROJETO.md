# PayFlow - Simplificando a Gestão de Assinaturas

## Integrantes da Equipe

- Felipe Rodighero Zarichta
- Levi da Rosa Gomes
- Renan Luis Balestrin Bez

## Descrição do Problema

Empresas que oferecem planos de assinaturas aos seus clientes dependem de gateways de pagamento para gerenciar suas cobranças e assinaturas. Considerando diferentes métodos de pagamento, moedas e fluxos de cobrança, ocorre a falta de centralização na gestão dos pagamentos, dificultando o controle financeiro e aumentando o risco de atrasos ou perda de informação.

## Objetivo do Sistema

Fornecer a empresas uma maneira fácil, organizada e centralizada de gerenciar faturas, pagamentos e assinaturas, através de uma aplicação web intuitiva.

## Tecnologias Pretendidas

- Wireframes e Design - Figma
- Front-end - React.js
- Back-end - Node.js
  - Arquitetura REST
  - Framework Express.js -> Nest.js
- Database - Postgres
  - ORM TypeORM
- Testes - Jest e Vite
- CI/CD - Docker, Jenkins e Netlify
- Integrações
  - Google Calendar
  - AWS SES
  - Telegram (talvez)
  - Slack (talvez)

## Funcionalidades Principais

- [ ] Funcionalidade 1 - CRUD para gerenciar faturas, pagamentos e assinaturas - obrigatório
- [ ] Funcionalidade 2 - Envio de lembretes e cobranças - obrigatório
- [ ] Funcionalidade 3 - Integração automática com faturas geradas por diferentes fontes - obrigatório
- [ ] Funcionalidade 4 - API de integração - obrigatório
- [ ] Funcionalidade 5 - Webhooks de monitoramento de atividades - opcional
- [ ] Funcionalidade 6 - Geração de relatórios - opcional

## Requisitos Funcionais e Não Funcionais

- Funcionais:
  - RF01: Autenticação
  - RF02: Upload e Integração de Faturas
  - RF03: Lembretes e Alertas Automáticos
  - RF04: Organização e Categorização de Faturas
  - RF05: Geração de Relatórios
  - RFO6: Acesso Multiplataforma
- Não Funcionais:
  - RNF01: Consistência dos Dados
  - RNF02: Segurança dos Dados
  - RNF03: Usabilidade
  - RNF04: Compatibilidade
  - RNF05: Escalabilidade

## Prototipação Inicial

(Se possível, insira um esboço ou link para o protótipo)
