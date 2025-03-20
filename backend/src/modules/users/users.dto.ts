import { IsUUID, IsDate, IsString, IsIn, IsObject, IsOptional, IsEmail, IsStrongPassword } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateUserDto {
    @IsObject()
    @IsOptional()
    organization: Record<string, any>;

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
}

export class UpdateUserDto extends CreateUserDto { }