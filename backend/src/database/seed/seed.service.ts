import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";
import { faker } from "@faker-js/faker";
import { Organization } from "../entities/organization.entity";
import { Customer } from "../entities/customer.entity";
import { Product } from "../entities/product.entity";
import { Subscription } from "../entities/subscription.entity";
import { Invoice } from "../entities/invoice.entity";

@Injectable()
export class SeedService {
    constructor(private readonly dataSource: DataSource) { }

    async seedOrganizations() {
        const organizationRepository = this.dataSource.getRepository(Organization);

        const organizations = Array.from({ length: 5 }).map(() => {
            return organizationRepository.create({
                name: faker.company.name(),
                email: faker.internet.email(),
                phone: faker.phone.number(),
                docType: faker.helpers.arrayElement(["cnpj", "ein", "vat"]),
                document: faker.string.uuid(),
                country: faker.location.countryCode(),
                status: faker.helpers.arrayElement(["active", "inactive", "suspended"]),
            });
        });

        await organizationRepository.save(organizations);
        console.log("📌 Seed de Organizations inserida com sucesso!");
    }

    async seedCustomers() {
        const customerRepository = this.dataSource.getRepository(Customer);
        const organizationRepository = this.dataSource.getRepository(Organization);

        const organizations = await organizationRepository.find();

        const customers = Array.from({ length: 5 }).map(() => {
            const randomOrganization = faker.helpers.arrayElement(organizations);

            return customerRepository.create({
                name: faker.person.fullName(),
                email: faker.internet.email(),
                phone: faker.phone.number(),
                docType: faker.helpers.arrayElement(["cnpj", "ein", "vat"]),
                document: faker.string.uuid(),
                country: faker.location.countryCode(),
                organization: randomOrganization,
            });
        });

        await customerRepository.save(customers);
        console.log("📌 Seed de Customers inserida com sucesso!");
    }

    async seedProducts() {
        const productRepository = this.dataSource.getRepository(Product);
        const organizationRepository = this.dataSource.getRepository(Organization);

        const organizations = await organizationRepository.find();

        const products = Array.from({ length: 5 }).map(() => {
            const randomOrganization = faker.helpers.arrayElement(organizations);

            return productRepository.create({
                name: faker.commerce.productName(),
                description: faker.commerce.productDescription(),
                price: parseFloat(faker.commerce.price()),
                gateway: faker.helpers.arrayElement(["gateway1", "gateway2", "gateway3"]),
                currency: faker.helpers.arrayElement(["USD", "EUR", "BRL"]),
                paymentMethod: faker.helpers.arrayElement(["cartao", "boleto", "pix"]),
                billingCycle: faker.helpers.arrayElement(["mensal", "anual", "semestral"]),
                createdAt: faker.date.past(),
                updatedAt: faker.date.recent(),
                organization: randomOrganization,
            });
        });

        await productRepository.save(products);
        console.log("📌 Seed de Products inserida com sucesso!");
    }

    async seedSubscriptions() {
        const subscriptionRepository = this.dataSource.getRepository(Subscription);
        const organizationRepository = this.dataSource.getRepository(Organization);
        const customerRepository = this.dataSource.getRepository(Customer);
        const productRepository = this.dataSource.getRepository(Product);

        const organizations = await organizationRepository.find();
        const customers = await customerRepository.find();
        const products = await productRepository.find();

        const subscriptions = Array.from({ length: 5 }).map(() => {
            const organization = faker.helpers.arrayElement(organizations);
            const customer = faker.helpers.arrayElement(customers);
            const product = faker.helpers.arrayElement(products);

            return subscriptionRepository.create({
                startDate: faker.date.past(),
                expiresAt: faker.date.future(),
                paymentMethod: faker.helpers.arrayElement(["cartao", "boleto", "pix"]),
                status: faker.helpers.arrayElement(["active", "canceled", "overdue"]),
                organization: organization,
                customer: customer,
                product: product
            });
        });

        await subscriptionRepository.save(subscriptions);
        console.log("📌 Seed de Subscriptions inserida com sucesso!");
    }

    async seedInvoices() {
        const invoiceRepository = this.dataSource.getRepository(Invoice);
        const subscriptionRepository = this.dataSource.getRepository(Subscription);
        const organizationRepository = this.dataSource.getRepository(Organization);
        const costumerRepository = this.dataSource.getRepository(Customer);


        const subscriptions = await subscriptionRepository.find();
        const organizations = await organizationRepository.find();
        const costumers = await costumerRepository.find();

        const invoices = Array.from({ length: 5 }).map(() => {
            const randomOrganization = faker.helpers.arrayElement(organizations);
            const randomCostumer = faker.helpers.arrayElement(costumers);

            const subscription = faker.helpers.arrayElement(subscriptions);

            return invoiceRepository.create({
                dueDate: faker.date.future(),
                amount: parseFloat(faker.commerce.price()),
                status: faker.helpers.arrayElement(["pending", "paid", "overdue", "canceled"]),
                paymentMethod: faker.helpers.arrayElement(["cartao", "boleto", "pix"]),
                subscription: subscription,
                organization: randomOrganization,
                customer: randomCostumer,
                gatewayReference: faker.string.uuid()
            });
        });

        await invoiceRepository.save(invoices);
        console.log("📌 Seed de Invoices inserida com sucesso!");
    }
}
