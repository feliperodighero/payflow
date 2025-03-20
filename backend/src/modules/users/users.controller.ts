import { Controller, Get, Post, Body, Param, Patch, Delete, Inject, Query, NotFoundException, HttpException } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto, UpdateUserDto } from './users.dto';
import Redis from 'ioredis';

@Controller('users')
export class UsersController {
    constructor(
        private readonly usersService: UsersService,
        @Inject('REDIS_CLIENT') private readonly redisClient: Redis,
    ) { }

    @Post()
    create(@Body() dto: CreateUserDto) {
        return this.usersService.create(dto);
    }

    @Get()
    findAll() {
        return this.usersService.findAll();
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.usersService.findOne(id);
    }

    @Get(':id')
    findByOrg(@Param('organizationId') id: string) {
        return this.usersService.findByOrg(id);
    }

    @Patch(':id')
    update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
        return this.usersService.update(id, dto);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.usersService.remove(id);
    }
}
