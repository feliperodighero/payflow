export interface IAuthService {
    signup(username: string, password: string, first_name: string, last_name: string): Promise<any>;
    login(username: string, password: string): Promise<any>;
    validateUser(access_token: string): Promise<boolean>;
    validateUserEmail(email: string, token?: string): Promise<any>;
    logout(access_token: string): Promise<void>;
}
