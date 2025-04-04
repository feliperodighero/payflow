export interface IAuthService {
  signup(
    username: string,
    password: string,
    first_name: string,
    last_name: string,
  ): Promise<any>;
  login(username: string, password: string): Promise<any>;
  validateToken(
    access_token: string,
  ): Promise<{ user: any; isAuthenticated: boolean }>;
  validateUserEmail(email: string, token?: string): Promise<any>;
  logout(access_token: string): Promise<void>;
  resendVerificationEmail(email: string): Promise<void>;
}
