import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface AuthenticatedUser {
  idUsuario: number;
  correo: string;
  usuario: string;
  nombres: string;
  apellidoPaterno: string;
  apellidoMaterno: string | null;
  estado: string;
  roles: string[];
  permisos: string[];
  jti: string;
  exp?: number;
}

export const CurrentUser = createParamDecorator(
  (data: keyof AuthenticatedUser | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest<{ user?: AuthenticatedUser }>();
    const user = request.user;
    if (!user) {
      return undefined;
    }
    return data ? user[data] : user;
  },
);
