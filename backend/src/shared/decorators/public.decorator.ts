import { SetMetadata } from '@nestjs/common';

// Definindo uma chave de metadados customizada
export const IS_PUBLIC_KEY = 'isPublic';

// Decorador para liberar o acesso à rota sem passar pelo guard de autenticação
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
