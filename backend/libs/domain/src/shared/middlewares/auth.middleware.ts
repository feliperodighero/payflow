// auth.middleware.ts
import { Injectable, NestMiddleware, UnauthorizedException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthMiddleware implements NestMiddleware {
    constructor(private readonly jwtService: JwtService) { }

    use(req: Request, _: Response, next: NextFunction) {
        const authHeader = req.headers.authorization;
        const token = authHeader?.split(' ')[1];

        if (!token) throw new UnauthorizedException('Token not found');

        try {
            const decoded = this.jwtService.verify(token);
            (req as RequestWithUser).user = decoded;
            next();
        } catch {
            throw new UnauthorizedException('Invalid token');
        }
    }
}

export interface RequestWithUser extends Request {
    user: any;
}
