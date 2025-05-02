import { IsUUID, IsDate, IsString, IsIn, IsObject, IsOptional, IsEmail, IsStrongPassword } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateUserDto {
    @IsString()
    @IsEmail()
    email: string;

    @IsString()
    @IsStrongPassword()
    password: string;

    @IsString()
    first_name: string;

    @IsString()
    last_name: string;

    @IsString()
    @IsOptional()
    @IsIn(['admin', 'user'])
    role?: string;
}

export class UpdateUserDto {
    @IsString()
    first_name: string;

    @IsString()
    last_name: string;

    @IsString()
    @IsOptional()
    @IsIn(['admin', 'user'])
    role?: string;
}