import { Injectable, UnauthorizedException } from '@nestjs/common';
import { createClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseAuthService {
    private supabase = createClient(
        process.env.SUPABASE_URL || '',
        process.env.SUPABASE_API_KEY || ''
    );

    async signUp(email: string, password: string) {
        const { data, error } = await this.supabase.auth.signUp({ email, password });
        if (error) {
            throw new Error(error.message);
        }
        return data;
    }

    async signIn(email: string, password: string) {
        const { data, error } = await this.supabase.auth.signInWithPassword({ email, password });
        if (error) {
            throw new Error(error.message);
        }
        return data;
    }

    async validateToken(token: string): Promise<any> {
        const { data, error } = await this.supabase.auth.getUser(token);

        if (error) {
            throw new UnauthorizedException('Invalid token');
        }

        return data.user;
    }

    async getUser(accessToken: string) {
        const { data, error } = await this.supabase.auth.getUser(accessToken);
        if (error) {
            throw new Error(error.message);
        }
        return data;
    }
}