import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";
import { faker } from "@faker-js/faker";
import { Client } from "../../entities/client.entity";
import { Customer } from "../../entities/customer.entity";
import { Product } from "../../entities/product.entity";
import { Subscription } from "../../entities/subscription.entity";
import { Invoice } from "../../entities/invoice.entity";

@Injectable()
export class SeedService {
  constructor(private readonly dataSource: DataSource) {}

  async seedClients() {
    const clientRepository = this.dataSource.getRepository(Client);

    const clients = Array.from({ length: 5 }).map(() => {
      return clientRepository.create({
        name: faker.person.fullName(),
        email: faker.internet.email(),
        phone: faker.phone.number(),
        docType: faker.helpers.arrayElement(["cnpj", "ein", "vat"]),
        document: faker.string.uuid(),
        country: faker.location.countryCode(),
        status: faker.helpers.arrayElement(["active", "inactive", "suspended"]),
      });
    });

    await clientRepository.save(clients);
    console.log("📌 Seed de Clients inserida com sucesso!");
  }

  async seedCustomers() {
    const customerRepository = this.dataSource.getRepository(Customer);
    const clientRepository = this.dataSource.getRepository(Client);

    const clients = await clientRepository.find();

    const customers = Array.from({ length: 5 }).map(() => {
        const randomClient = faker.helpers.arrayElement(clients);

        return customerRepository.create({
            name: faker.person.fullName(),
            email: faker.internet.email(),
            phone: faker.phone.number(),
            docType: faker.helpers.arrayElement(["cnpj", "ein", "vat"]),
            document: faker.string.uuid(),
            country: faker.location.countryCode(),
            client: randomClient,
        });
    });

    await customerRepository.save(customers);
    console.log("📌 Seed de Customers inserida com sucesso!");
}

    async seedProducts() {
        const productRepository = this.dataSource.getRepository(Product);
        const clientRepository = this.dataSource.getRepository(Client);

        const clients = await clientRepository.find();

        const products = Array.from({ length: 5 }).map(() => {
            const randomClient = faker.helpers.arrayElement(clients);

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
                client: randomClient,
            });
        });

        await productRepository.save(products);
        console.log("📌 Seed de Products inserida com sucesso!");
    }

    async seedSubscriptions() {
        const subscriptionRepository = this.dataSource.getRepository(Subscription);
        const clientRepository = this.dataSource.getRepository(Client);
        const customerRepository = this.dataSource.getRepository(Customer);
        const productRepository = this.dataSource.getRepository(Product);

        const clients = await clientRepository.find();
        const customers = await customerRepository.find();
        const products = await productRepository.find();

        const subscriptions = Array.from({ length: 5 }).map(() => {
            const client = faker.helpers.arrayElement(clients);
            const customer = faker.helpers.arrayElement(customers);
            const product = faker.helpers.arrayElement(products);

            return subscriptionRepository.create({
                startDate: faker.date.past(),
                expiresAt: faker.date.future(),
                paymentMethod: faker.helpers.arrayElement(["cartao", "boleto", "pix"]),
                status: faker.helpers.arrayElement(["active", "canceled", "overdue"]),
                client: client,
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
        const clientRepository = this.dataSource.getRepository(Client);
        const costumerRepository = this.dataSource.getRepository(Customer);


        const subscriptions = await subscriptionRepository.find();
        const clients = await clientRepository.find();
        const costumers = await costumerRepository.find();

        const invoices = Array.from({ length: 5 }).map(() => {
            const randomClient = faker.helpers.arrayElement(clients);
            const randomCostumer = faker.helpers.arrayElement(costumers);

            const subscription = faker.helpers.arrayElement(subscriptions);

            return invoiceRepository.create({
                dueDate: faker.date.future(),
                amount: parseFloat(faker.commerce.price()),
                status: faker.helpers.arrayElement(["pending", "paid", "overdue", "canceled"]),
                paymentMethod: faker.helpers.arrayElement(["cartao", "boleto", "pix"]),
                subscription: subscription,
                client: randomClient,
                customer: randomCostumer,
                gatewayReference: faker.string.uuid()
            });
        });

        await invoiceRepository.save(invoices);
        console.log("📌 Seed de Invoices inserida com sucesso!");
    }
}
