import { Request, Response, NextFunction } from "express";

export const errorMiddleware = (err: any, _req: Request, res: Response, _next: NextFunction) => {
    const statusCode = err.status || 500;
    const message = err.message || "Erro interno do servidor";
    res.status(statusCode).json({ error: message });
};