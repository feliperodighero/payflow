import { Controller, Get, Post, Body, Param, Delete, UseGuards, Req, Put, Res, Query, HttpException } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto, UpdateUserDto } from './dtos/user.dto';
import { SupabaseAuthGuard } from '@app/domain/modules/auth/guards/SupabaseAuthGuard';
import { JwtAuthGuard } from '@app/domain/modules/auth/guards/JwtAuthGuard';
import { OrganizationScopeGuard } from '@app/domain/modules/auth/guards/OrganizationScopeGuard';
import { PermissionGuard } from '@app/domain/modules/auth/guards/PermissionGuard';
import { Public } from '@app/domain/shared/decorators/public.decorator';
import { Action, RequirePermission } from '@app/domain/shared/decorators/rolePermission.decorator';
import { Response } from 'express';

const AuthGuard = process.env.USE_SUPABASE === 'true' ? SupabaseAuthGuard : JwtAuthGuard;

@Controller('users')
@UseGuards(AuthGuard, OrganizationScopeGuard, PermissionGuard)
export class UsersController {
    constructor(
        private readonly usersService: UsersService,
    ) { }

    @RequirePermission(Action.CREATE)
    @Post('invite')
    inviteUser(@Req() req, @Body() dto: { email: string; role: string }) {
        return this.usersService.inviteUser(
            dto.email,
            dto.role,
            req.user.organizationId
        );
    }

    @RequirePermission(Action.CREATE)
    @Post('generate-invite')
    generateInvite(@Req() req) {
        return this.usersService.generateInvite(req.user.organizationId);
    }

    @Public()
    @Post('accept-invitation')
    async acceptInvitation(@Body() dto: { user: CreateUserDto, token: string }) {
        return this.usersService.completeInvitedUserRegistration(
            dto.user.email, dto.token,
            {
                email: dto.user.email,
                first_name: dto.user.first_name,
                last_name: dto.user.last_name,
                password: dto.user.password
            }
        );
    }

    @Public()
    @Get('validate')
    async validateEmail(
        @Query('email') email: string,
        @Query('token') token: string,
        @Res() res: Response,
    ) {
        try {
            const result = await this.usersService.validateEmail(email, token);
            return res.status(200).json(result);
        } catch (error) {
            throw new HttpException(error.message, error.status || 500);
        }
    }

    @RequirePermission(Action.READ)
    @Get()
    findAll(@Req() req) {
        return this.usersService.findAll(req.user.organizationId);
    }

    @RequirePermission(Action.READ)
    @Get(':id')
    findOne(@Req() req, @Param('id') id: string) {
        return this.usersService.findOne(id, req.user.organizationId);
    }

    @RequirePermission(Action.UPDATE)
    @Put(':id')
    update(@Req() req, @Param('id') id: string, @Body() dto: UpdateUserDto) {
        return this.usersService.update(id, dto, req.user.organizationId, req.user);
    }

    @RequirePermission(Action.DELETE)
    @Delete(':id')
    async remove(@Req() req, @Param('id') id: string, @Res() res: Response): Promise<Response> {
        await this.usersService.remove(id, req.user.organizationId);
        return res.status(204).send();
    }
}
