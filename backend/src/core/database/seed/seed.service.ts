import { Injectable } from "@nestjs/common";
import { faker } from "@faker-js/faker";
import { Organization } from "../entities/organization.entity";
import { Customer } from "../entities/customer.entity";
import { Product } from "../entities/product.entity";
import { Subscription } from "../entities/subscription.entity";
import { Invoice } from "../entities/invoice.entity";
import { DataSource } from "typeorm";

@Injectable()
export class SeedService {
    constructor(private readonly dataSource: DataSource) { }

    async seed() {
        // Executando na ordem correta para respeitar as dependências
        await this.seedOrganizations();
        await this.seedCustomers();
        await this.seedProducts();
        await this.seedSubscriptions();
        await this.seedInvoices();

        console.log("✅ Database seeded successfully!");
    }

    async seedOrganizations() {
        const organizationRepository = this.dataSource.getRepository(Organization);

        // Criando dados mais realistas para 3 organizações
        const organizations = [
            organizationRepository.create({
                name: "Acme Corporation",
                email: "contact@acmecorp.com",
                phone: "+1 (555) 123-4567",
                taxIdType: "ein",
                taxId: "12-3456789",
                country: "US",
                status: "active",
                createdAt: faker.date.past({ years: 2 }),
                updatedAt: faker.date.recent()
            }),
            organizationRepository.create({
                name: "Tech Solutions Brasil",
                email: "contato@techsolutions.com.br",
                phone: "+55 (11) 98765-4321",
                taxIdType: "cnpj",
                taxId: "12.345.678/0001-90",
                country: "BR",
                status: "active",
                createdAt: faker.date.past({ years: 1 }),
                updatedAt: faker.date.recent()
            }),
            organizationRepository.create({
                name: "European Trading GmbH",
                email: "info@eurotrading.eu",
                phone: "+49 30 12345678",
                taxIdType: "vat",
                taxId: "DE123456789",
                country: "DE",
                status: "inactive",
                createdAt: faker.date.past({ years: 1, refDate: new Date(new Date().setMonth(new Date().getMonth() - 8)) }),
                updatedAt: faker.date.recent()
            })
        ];

        await organizationRepository.save(organizations);
        console.log("📌 Organizations seeded successfully!");
        return organizations;
    }

    async seedCustomers() {
        const customerRepository = this.dataSource.getRepository(Customer);
        const organizationRepository = this.dataSource.getRepository(Organization);

        const organizations = await organizationRepository.find();

        // Dados mais realistas para clientes, distribuídos entre as organizações
        const customers = [
            // Clientes da primeira organização
            customerRepository.create({
                name: "John Smith",
                email: "john.smith@example.com",
                phone: "+1 (555) 987-6543",
                taxIdType: "passport",
                taxId: "US12345678",
                country: "US",
                organization: organizations[0],
                createdAt: faker.date.past({ years: 1 }),
                updatedAt: faker.date.recent()
            }),
            customerRepository.create({
                name: "Jane Doe",
                email: "jane.doe@example.com",
                phone: "+1 (555) 456-7890",
                taxIdType: "passport",
                taxId: "US87654321",
                country: "US",
                organization: organizations[0],
                createdAt: faker.date.past({ years: 1, refDate: new Date(new Date().setMonth(new Date().getMonth() - 6)) }),
                updatedAt: faker.date.recent()
            }),

            // Clientes da segunda organização
            customerRepository.create({
                name: "Maria Silva",
                email: "maria.silva@exemplo.com.br",
                phone: "+55 (11) 91234-5678",
                taxIdType: "cpf",
                taxId: "123.456.789-00",
                country: "BR",
                organization: organizations[1],
                createdAt: faker.date.past({ years: 1, refDate: new Date(new Date().setMonth(new Date().getMonth() - 8)) }),
                updatedAt: faker.date.recent()
            }),
            customerRepository.create({
                name: "José Santos",
                email: "jose.santos@exemplo.com.br",
                phone: "+55 (11) 99876-5432",
                taxIdType: "cnpj",
                taxId: "98.765.432/0001-10",
                country: "BR",
                organization: organizations[1],
                createdAt: faker.date.past({ years: 1, refDate: new Date(new Date().setMonth(new Date().getMonth() - 5)) }),
                updatedAt: faker.date.recent()
            }),

            // Cliente da terceira organização
            customerRepository.create({
                name: "Hans Mueller",
                email: "hans.mueller@beispiel.de",
                phone: "+49 30 98765432",
                taxIdType: "passport",
                taxId: "DE98765432",
                country: "DE",
                organization: organizations[2],
                createdAt: faker.date.past({ years: 1, refDate: new Date(new Date().setMonth(new Date().getMonth() - 3)) }),
                updatedAt: faker.date.recent()
            })
        ];

        await customerRepository.save(customers);
        console.log("📌 Customers seeded successfully!");
        return customers;
    }

    async seedProducts() {
        const productRepository = this.dataSource.getRepository(Product);
        const organizationRepository = this.dataSource.getRepository(Organization);

        const organizations = await organizationRepository.find();

        // Produtos mais realistas para cada organização
        const products = [
            // Produtos da primeira organização (US)
            productRepository.create({
                name: "Premium Plan",
                description: "Enterprise-grade solution with priority support",
                price: 99.99,
                gateway: "stripe",
                currency: "USD",
                paymentMethod: "cartao",
                billingCycle: "monthly",
                organization: organizations[0],
                createdAt: faker.date.past({ years: 1 }),
                updatedAt: faker.date.recent()
            }),
            productRepository.create({
                name: "Basic Plan",
                description: "Essential features for small businesses",
                price: 29.99,
                gateway: "stripe",
                currency: "USD",
                paymentMethod: "cartao",
                billingCycle: "monthly",
                organization: organizations[0],
                createdAt: faker.date.past({ years: 1, refDate: new Date(new Date().setMonth(new Date().getMonth() - 10)) }),
                updatedAt: faker.date.recent()
            }),

            // Produtos da segunda organização (BR)
            productRepository.create({
                name: "Plano Empresarial",
                description: "Solução completa para médias e grandes empresas",
                price: 199.90,
                gateway: "mercadopago",
                currency: "BRL",
                paymentMethod: "pix",
                billingCycle: "monthly",
                organization: organizations[1],
                createdAt: faker.date.past({ years: 1, refDate: new Date(new Date().setMonth(new Date().getMonth() - 8)) }),
                updatedAt: faker.date.recent()
            }),
            productRepository.create({
                name: "Plano Básico",
                description: "Recursos essenciais para pequenos negócios",
                price: 49.90,
                gateway: "mercadopago",
                currency: "BRL",
                paymentMethod: "boleto",
                billingCycle: "yearly",
                organization: organizations[1],
                createdAt: faker.date.past({ years: 1, refDate: new Date(new Date().setMonth(new Date().getMonth() - 6)) }),
                updatedAt: faker.date.recent()
            }),

            // Produto da terceira organização (DE)
            productRepository.create({
                name: "Business Suite",
                description: "Complete business management solution",
                price: 89.99,
                gateway: "adyen",
                currency: "EUR",
                paymentMethod: "cartao",
                billingCycle: "monthly",
                organization: organizations[2],
                createdAt: faker.date.past({ years: 1, refDate: new Date(new Date().setMonth(new Date().getMonth() - 4)) }),
                updatedAt: faker.date.recent()
            })
        ];

        await productRepository.save(products);
        console.log("📌 Products seeded successfully!");
        return products;
    }

    async seedSubscriptions() {
        const subscriptionRepository = this.dataSource.getRepository(Subscription);
        const organizationRepository = this.dataSource.getRepository(Organization);
        const customerRepository = this.dataSource.getRepository(Customer);
        const productRepository = this.dataSource.getRepository(Product);

        const organizations = await organizationRepository.find();
        const customers = await customerRepository.find();
        const products = await productRepository.find();

        // Criando assinaturas com combinações realistas
        const subscriptions = [
            // Primeira organização
            subscriptionRepository.create({
                organization: organizations[0],
                customer: customers[0],  // John Smith
                product: products[0],    // Premium Plan
                startDate: faker.date.past({ years: 1, refDate: new Date(new Date().setMonth(new Date().getMonth() - 6)) }),
                expiresAt: faker.date.future({ years: 1 }),
                paymentMethod: "cartao",
                status: "active",
                createdAt: faker.date.past({ years: 1, refDate: new Date(new Date().setMonth(new Date().getMonth() - 6)) }),
                updatedAt: faker.date.recent()
            }),
            subscriptionRepository.create({
                organization: organizations[0],
                customer: customers[1],  // Jane Doe
                product: products[1],    // Basic Plan
                startDate: faker.date.past({ years: 1, refDate: new Date(new Date().setMonth(new Date().getMonth() - 3)) }),
                expiresAt: new Date(new Date().setMonth(new Date().getMonth() + 9)),
                paymentMethod: "cartao",
                status: "active",
                createdAt: faker.date.past({ years: 1, refDate: new Date(new Date().setMonth(new Date().getMonth() - 3)) }),
                updatedAt: faker.date.recent()
            }),

            // Segunda organização
            subscriptionRepository.create({
                organization: organizations[1],
                customer: customers[2],  // Maria Silva
                product: products[2],    // Plano Empresarial
                startDate: faker.date.past({ years: 1, refDate: new Date(new Date().setMonth(new Date().getMonth() - 4)) }),
                expiresAt: new Date(new Date().setMonth(new Date().getMonth() + 8)),
                paymentMethod: "pix",
                status: "active",
                createdAt: faker.date.past({ years: 1, refDate: new Date(new Date().setMonth(new Date().getMonth() - 6)) }),
                updatedAt: faker.date.recent()
            }),
            subscriptionRepository.create({
                organization: organizations[1],
                customer: customers[3],  // José Santos
                product: products[3],    // Plano Básico
                startDate: faker.date.past({ years: 1, refDate: new Date(new Date().setMonth(new Date().getMonth() - 5)) }),
                expiresAt: faker.date.future({ years: 1 }),
                paymentMethod: "boleto",
                status: "overdue",
                createdAt: faker.date.past({ years: 1, refDate: new Date(new Date().setMonth(new Date().getMonth() - 5)) }),
                updatedAt: faker.date.recent()
            }),

            // Terceira organização
            subscriptionRepository.create({
                organization: organizations[2],
                customer: customers[4],  // Hans Mueller
                product: products[4],    // Business Suite
                startDate: faker.date.past({ years: 1, refDate: new Date(new Date().setMonth(new Date().getMonth() - 2)) }),
                expiresAt: new Date(new Date().setMonth(new Date().getMonth() + 10)),
                paymentMethod: "cartao",
                status: "active",
                createdAt: faker.date.past({ years: 1, refDate: new Date(new Date().setMonth(new Date().getMonth() - 2)) }),
                updatedAt: faker.date.recent()
            })
        ];

        await subscriptionRepository.save(subscriptions);
        console.log("📌 Subscriptions seeded successfully!");
        return subscriptions;
    }

    async seedInvoices() {
        const invoiceRepository = this.dataSource.getRepository(Invoice);
        const subscriptionRepository = this.dataSource.getRepository(Subscription);

        const subscriptions = await subscriptionRepository.find({
            relations: ["organization", "customer"]
        });

        // Criando faturas associadas às assinaturas existentes
        const invoices: Invoice[] = [];

        // Para cada assinatura, criamos 2 faturas (uma paga e uma pendente)
        for (const subscription of subscriptions) {
            // Fatura paga (mês anterior)
            invoices.push(
                invoiceRepository.create({
                    customer: subscription.customer,
                    subscription: subscription,
                    amount: 200,
                    dueDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
                    status: "paid",
                    paymentMethod: subscription.paymentMethod,
                    gatewayReference: faker.string.alphanumeric(16)
                })
            );

            // Fatura atual (pendente ou vencida, dependendo do status da assinatura)
            const status = subscription.status === "overdue" ? "overdue" : "pending";
            const dueDate = status === "overdue"
                ? new Date(Date.now() - 15 * 24 * 60 * 60 * 1000) // 15 days ago
                : new Date(Date.now() + 15 * 24 * 60 * 60 * 1000); // 15 days in the future

            invoices.push(
                invoiceRepository.create({
                    customer: subscription.customer,
                    subscription: subscription,
                    amount: 210,
                    dueDate: dueDate,
                    status: status,
                    paymentMethod: subscription.paymentMethod,
                    ...(status === "overdue" && { gatewayReference: faker.string.alphanumeric(16) }),
                    createdAt: faker.date.recent({ days: 10 }),
                    updatedAt: faker.date.recent()
                })
            );
        }

        await invoiceRepository.save(invoices);
        console.log("📌 Invoices seeded successfully!");
        return invoices;
    }

}