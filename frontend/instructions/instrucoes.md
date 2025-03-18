# Overview

Empresas que oferecem planos de assinaturas aos seus clientes dependem de gateways de pagamento para gerenciar suas cobranças e assinaturas. Considerando diferentes métodos de pagamento, moedas e fluxos de cobrança, ocorre a falta de centralização na gestão dos pagamentos, dificultando o controle financeiro e aumentando o risco de atrasos ou perda de informação. Payflow resolve isso fornecendo a empresas uma maneira fácil, organizada e centralizada de gerenciar faturas, pagamentos e assinaturas, através de uma aplicação web intuitiva. Configure e lance novas ofertas rapidamente, ajuste os melhores preços, faça upsell de produtos únicos, comemore com assinaturas de presente e atraia clientes por meio de promoções com desconto. Obtenha uma visão completa dos assinantes e assinaturas e gerencie tudo com facilidade por meio de ferramentas integradas de assinatura e comunicação que simplificam a complexidade e aceleram o crescimento.

Usando React, shadcn, tailwind, Lucid Icon, TypeORM, com integrações de Google Calendar, AWS SES

# Core functionalities

1. **Planos, Preços e Promoções**

   1. Criar e personalizar planos de assinatura (mensal, anual, trial).
   2. Definir preços diferenciados por região, moeda ou público-alvo.
   3. Configurar descontos e cupons promocionais.
   4. Implementar upsell e cross-sell de produtos complementares.
   5. Gerenciar assinaturas de presente e ofertas sazonais.

2. **Gestão de Assinantes**

   1. Exibir dashboard com visão geral dos assinantes.
   2. Permitir cadastro e gerenciamento de assinantes.
   3. Segmentar assinantes por comportamento, plano ou status.
   4. Enviar notificações automáticas sobre renovações e vencimentos.

3. **Orquestração de Pagamentos**

   1. Integrar com gateways de pagamento (ex.: Stripe, PayPal).
   2. Suportar pagamentos via cartão de crédito, boleto e Pix.
   3. Monitorar transações e falhas de pagamento.
   4. Automatizar tentativas de cobrança em caso de falha.
   5. Gerenciar reembolsos e estornos.

4. **Faturamento Recorrente**
   1. Emitir e enviar faturas automaticamente.
   2. Permitir modelos flexíveis de cobrança (fixo, por uso, escalonado).
   3. Automatizar renovações e cancelamentos.
   4. Gerar relatórios financeiros detalhados.
   5. Implementar notificações de inadimplência e recuperação de pagamento.

# Docs

Libs: Stripe, stripe-billing, kill bill, lemon squeezy, mercado pago
