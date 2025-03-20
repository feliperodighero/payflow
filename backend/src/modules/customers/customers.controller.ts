import { Controller, Get, Post, Put, Delete, Param, Body, Res, HttpStatus, UseGuards } from '@nestjs/common';
import { Response } from 'express';
import { CustomersService } from './customers.service';
import { CreateCustomerDto, UpdateCustomerDto } from './customer.dto';
import { Customer } from '../../database/entities/customer.entity';
import { JwtAuthGuard } from 'src/common/guards/JwtAuthGuard';

@Controller('customers')
export class CustomersController {
    constructor(private readonly service: CustomersService) { }

    @UseGuards(JwtAuthGuard)
    @Post()
    async create(@Body() dto: CreateCustomerDto): Promise<Customer> {
        return this.service.create(dto);
    }

    @UseGuards(JwtAuthGuard)
    @Get()
    async findAll(): Promise<Customer[]> {
        return this.service.findAll();
    }

    @UseGuards(JwtAuthGuard)
    @Get(':id')
    async findOne(@Param('id') id: string): Promise<Customer> {
        return this.service.findOne(id);
    }

    @UseGuards(JwtAuthGuard)
    @Put(':id')
    async update(@Param('id') id: string, @Body() dto: UpdateCustomerDto): Promise<Customer> {
        return this.service.update(id, dto);
    }

    @UseGuards(JwtAuthGuard)
    @Delete(':id')
    async remove(@Param('id') id: string, @Res() res: Response): Promise<Response> {
        await this.service.remove(id);
        return res.status(204).send();
    }
}
