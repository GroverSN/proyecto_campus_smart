import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { InjectRepository } from '@nestjs/typeorm';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Repository } from 'typeorm';
import { AuthenticatedUser } from '../../../common/decorators/current-user.decorator';
import { isActiveStatus } from '../../../common/utils/status.util';
import { Usuario } from '../../usuarios/entities/usuario.entity';
import { TokenRevocado } from '../entities/token-revocado.entity';

export interface JwtPayload {
  sub: number;
  correo: string;
  jti: string;
  exp?: number;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    @InjectRepository(Usuario)
    private readonly usuarioRepo: Repository<Usuario>,
    @InjectRepository(TokenRevocado)
    private readonly tokenRevocadoRepo: Repository<TokenRevocado>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey:
        configService.get<string>('jwt.secret') ??
        'dev_jwt_secret_change_in_production',
    });
  }

  async validate(payload: JwtPayload): Promise<AuthenticatedUser> {
    if (!payload?.sub || !payload?.jti) {
      throw new UnauthorizedException('Token invalido.');
    }

    const revoked = await this.tokenRevocadoRepo.findOne({
      where: { jti: payload.jti },
    });
    if (revoked) {
      throw new UnauthorizedException('La sesion fue cerrada. Inicia sesion nuevamente.');
    }

    const usuario = await this.usuarioRepo.findOne({
      where: { idUsuario: payload.sub },
      relations: [
        'usuarioRoles',
        'usuarioRoles.rol',
        'usuarioRoles.rol.rolPermisos',
        'usuarioRoles.rol.rolPermisos.permiso',
      ],
    });

    if (!usuario || !isActiveStatus(usuario.estado)) {
      throw new UnauthorizedException('Usuario inactivo o no autorizado.');
    }

    const rolesSet = new Set<string>();
    const permisosSet = new Set<string>();

    for (const ur of usuario.usuarioRoles ?? []) {
      const rol = ur.rol;
      if (!rol || !isActiveStatus(rol.estado)) continue;
      rolesSet.add(rol.nombre);

      for (const rp of rol.rolPermisos ?? []) {
        const permiso = rp.permiso;
        if (permiso && isActiveStatus(permiso.estado)) {
          permisosSet.add(permiso.codigo);
        }
      }
    }

    return {
      idUsuario: usuario.idUsuario,
      correo: usuario.correo,
      usuario: usuario.usuario,
      nombres: usuario.nombres,
      apellidoPaterno: usuario.apellidoPaterno,
      apellidoMaterno: usuario.apellidoMaterno,
      estado: usuario.estado,
      roles: Array.from(rolesSet),
      permisos: Array.from(permisosSet),
      jti: payload.jti,
      exp: payload.exp,
    };
  }
}
