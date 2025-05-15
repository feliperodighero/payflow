import { IsString, IsIn, IsOptional, IsEmail, IsStrongPassword } from 'class-validator';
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

export class GoogleUserDto {
    @IsString()
    @IsEmail()
    email: string;

    @IsString()
    first_name: string;

    @IsString()
    last_name: string;
}