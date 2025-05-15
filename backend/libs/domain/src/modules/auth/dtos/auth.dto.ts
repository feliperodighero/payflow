import { IsString, IsEmail, IsStrongPassword, IsOptional } from 'class-validator';

export class AuthDto {
    @IsString()
    @IsEmail()
    email: string;

    @IsOptional()
    @IsString()
    @IsStrongPassword({
        minLength: 8,
        minNumbers: 1,
        minUppercase: 1,
        minLowercase: 1,
        minSymbols: 1,
    })
    password: string;

    @IsOptional()
    @IsString()
    first_name: string;

    @IsOptional()
    @IsString()
    last_name: string;
}
