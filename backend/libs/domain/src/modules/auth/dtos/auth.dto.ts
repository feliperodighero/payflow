import { IsString, IsEmail, IsStrongPassword, IsOptional } from 'class-validator';

export class AuthDto {
    @IsString()
    @IsEmail()
    email: string;

    @IsOptional()
    @IsString()
    @IsStrongPassword({
        minLength: 4,
        minNumbers: 0,
        minUppercase: 0,
        minLowercase: 0,
        minSymbols: 0,
    })
    password: string;

    @IsOptional()
    @IsString()
    first_name: string;

    @IsOptional()
    @IsString()
    last_name: string;
}
