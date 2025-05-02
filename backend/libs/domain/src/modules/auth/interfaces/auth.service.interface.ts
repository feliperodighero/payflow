export interface IAuthService {
  signup(username: string, password: string, first_name: string, last_name: string): Promise<any>;
  resendConfirmationEmail(email: string): Promise<any>;
  login(username: string, password: string): Promise<any>;
  validateToken(access_token: string): Promise<{ user: any, isAuthenticated: boolean }>;
  validateEmail(email: string, token?: string): Promise<any>;
  logout(access_token: string): Promise<void>;
  changePassword(access_token: string, password: string): Promise<any>;
  forgotPassword(email: string): Promise<any>;
  resetPassword(email: string, token: string, newPassword: string): Promise<any>;
}
