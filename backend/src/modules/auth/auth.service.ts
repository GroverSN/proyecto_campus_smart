import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { createHash, randomBytes, randomUUID } from 'crypto';
import { DataSource, IsNull, MoreThan, Repository } from 'typeorm';
import { AuthenticatedUser } from '../../../common/decorators/current-user.decorator';
import { isActiveStatus } from '../../../common/utils/status.util';
import { Rol } from '../../roles/entities/rol.entity';
import { UsuarioRol } from '../../usuarios/entities/usuario-rol.entity';
import { Usuario } from '../../usuarios/entities/usuario.entity';
import { ForgotPasswordDto } from '../dto/forgot-password.dto';
import { LoginDto } from '../dto/login.dto';
import { RegisterDto } from '../dto/register.dto';
import { ResetPasswordDto } from '../dto/reset-password.dto';
import { PasswordResetToken } from '../entities/password-reset-token.entity';
import { TokenRevocado } from '../entities/token-revocado.entity';
import { MailService } from '../mail.service';
import { JwtPayload } from './strategies/jwt.strategy';

const DEFAULT_PUBLIC_ROLE = 'Estudiante-Docente';

@Injectable()
export class AuthService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly mailService: MailService,
    @InjectRepository(Usuario)
    private readonly usuarioRepo: Repository<Usuario>,
    @InjectRepository(PasswordResetToken)
    private readonly resetTokenRepo: Repository<PasswordResetToken>,
    @InjectRepository(TokenRevocado)
    private readonly tokenRevocadoRepo: Repository<TokenRevocado>,
  ) {}

  async register(dto: RegisterDto) {
    const correo = dto.correo.trim().toLowerCase();
    const username = dto.usuario.trim();
    const ci = dto.ci.trim();

    const existing = await this.usuarioRepo.findOne({
      where: [{ correo }, { usuario: username }, { ci }],
    });
    if (existing) {
      if (existing.correo.toLowerCase() === correo) {
        throw new ConflictException('El correo electronico ya esta registrado.');
      }
      if (existing.usuario === username) {
        throw new ConflictException('El nombre de usuario ya esta en uso.');
      }
      throw new ConflictException('El CI ya se encuentra registrado.');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const savedUser = await this.dataSource.transaction(async (manager) => {
      const userRepo = manager.getRepository(Usuario);
      const rolRepo = manager.getRepository(Rol);
      const usuarioRolRepo = manager.getRepository(UsuarioRol);

      const newUser = await userRepo.save(
        userRepo.create({
          nombres: dto.nombres.trim(),
          apellidoPaterno: dto.apellidoPaterno.trim(),
          apellidoMaterno: dto.apellidoMaterno?.trim() || null,
          ci,
          correo,
          usuario: username,
          passwordHash,
          telefono: dto.telefono?.trim() || null,
          fechaNac: dto.fechaNac || null,
          estado: 'activo',
        }),
      );

      let defaultRole = await rolRepo.findOne({
        where: { nombre: DEFAULT_PUBLIC_ROLE },
      });
      if (!defaultRole) {
        defaultRole = await rolRepo.save(
          rolRepo.create({
            nombre: DEFAULT_PUBLIC_ROLE,
            descripcion: 'Acceso a cursos, evaluaciones, progreso y comunidad',
            estado: 'activo',
          }),
        );
      }

      await usuarioRolRepo.save(
        usuarioRolRepo.create({
          idUsuario: newUser.idUsuario,
          idRol: defaultRole.idRol,
          fecha: new Date(),
        }),
      );

      return newUser;
    });

    const userWithAuth = await this.buildAuthResponseUser(savedUser.idUsuario);
    const accessToken = await this.signToken(savedUser.idUsuario, savedUser.correo);

    return {
      accessToken,
      usuario: userWithAuth,
    };
  }

  async login(dto: LoginDto) {
    const correo = dto.correo.trim().toLowerCase();

    const user = await this.usuarioRepo
      .createQueryBuilder('u')
      .addSelect('u.passwordHash')
      .where('LOWER(u.correo) = :correo', { correo })
      .getOne();

    if (!user) {
      throw new UnauthorizedException('Credenciales invalidas.');
    }

    if (!isActiveStatus(user.estado)) {
      throw new UnauthorizedException(
        'Tu cuenta se encuentra inactiva o suspendida. Contacta a administracion.',
      );
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Credenciales invalidas.');
    }

    const userWithAuth = await this.buildAuthResponseUser(user.idUsuario);
    const accessToken = await this.signToken(user.idUsuario, user.correo);

    return {
      accessToken,
      usuario: userWithAuth,
    };
  }

  async logout(user: AuthenticatedUser) {
    const existing = await this.tokenRevocadoRepo.findOne({
      where: { jti: user.jti },
    });
    if (!existing) {
      const expiresAt = user.exp
        ? new Date(user.exp * 1000)
        : new Date(Date.now() + 24 * 60 * 60 * 1000);
      await this.tokenRevocadoRepo.save(
        this.tokenRevocadoRepo.create({
          jti: user.jti,
          idUsuario: user.idUsuario,
          expiraEn: expiresAt,
        }),
      );
    }

    return { message: 'Sesion cerrada correctamente.' };
  }

  async me(user: AuthenticatedUser) {
    return this.buildAuthResponseUser(user.idUsuario);
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const correo = dto.correo.trim().toLowerCase();
    const genericResponse = {
      message:
        'Si el correo electronico esta registrado, recibiras instrucciones para restablecer tu contrasena.',
    };

    const user = await this.usuarioRepo
      .createQueryBuilder('u')
      .where('LOWER(u.correo) = :correo', { correo })
      .getOne();

    if (!user || !isActiveStatus(user.estado)) {
      return genericResponse;
    }

    const rawToken = randomBytes(24).toString('hex');
    const tokenHash = this.hashResetToken(rawToken);
    const expiresMinutes =
      this.configService.get<number>('passwordReset.expiresMinutes') ?? 30;
    const expiraEn = new Date(Date.now() + expiresMinutes * 60 * 1000);

    await this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(PasswordResetToken);
      await repo.update(
        { idUsuario: user.idUsuario, usadoEn: IsNull() },
        { usadoEn: new Date() },
      );

      await repo.save(
        repo.create({
          idUsuario: user.idUsuario,
          tokenHash,
          expiraEn,
        }),
      );
    });

    await this.mailService.sendPasswordResetEmail({
      to: user.correo,
      nombreCompleto: `${user.nombres} ${user.apellidoPaterno}`,
      token: rawToken,
      expiresMinutes,
    });

    return genericResponse;
  }

  async resetPassword(dto: ResetPasswordDto) {
    const tokenHash = this.hashResetToken(dto.token.trim());
    const now = new Date();

    const tokenRecord = await this.resetTokenRepo.findOne({
      where: {
        tokenHash,
        usadoEn: IsNull(),
        expiraEn: MoreThan(now),
      },
    });

    if (!tokenRecord) {
      throw new BadRequestException(
        'El token de recuperacion es invalido o ha expirado.',
      );
    }

    const newPasswordHash = await bcrypt.hash(dto.nuevaContrasena, 10);

    await this.dataSource.transaction(async (manager) => {
      const userRepo = manager.getRepository(Usuario);
      const resetRepo = manager.getRepository(PasswordResetToken);

      await userRepo.update(
        { idUsuario: tokenRecord.idUsuario },
        { passwordHash: newPasswordHash },
      );

      await resetRepo.update(
        { idToken: tokenRecord.idToken },
        { usadoEn: now },
      );
    });

    return {
      message: 'Tu contrasena ha sido restablecida correctamente.',
    };
  }

  private async signToken(idUsuario: number, correo: string): Promise<string> {
    const payload: JwtPayload = {
      sub: idUsuario,
      correo,
      jti: randomUUID(),
    };
    return this.jwtService.signAsync(payload);
  }

  private hashResetToken(rawToken: string): string {
    return createHash('sha256').update(rawToken).digest('hex');
  }

  private async buildAuthResponseUser(idUsuario: number) {
    const usuario = await this.usuarioRepo.findOneOrFail({
      where: { idUsuario },
      relations: [
        'usuarioRoles',
        'usuarioRoles.rol',
        'usuarioRoles.rol.rolPermisos',
        'usuarioRoles.rol.rolPermisos.permiso',
      ],
    });

    const rolesSet = new Set<string>();
    const permisosSet = new Set<string>();

    for (const ur of usuario.usuarioRoles ?? []) {
      if (!ur.rol || !isActiveStatus(ur.rol.estado)) continue;
      rolesSet.add(ur.rol.nombre);
      for (const rp of ur.rol.rolPermisos ?? []) {
        if (rp.permiso && isActiveStatus(rp.permiso.estado)) {
          permisosSet.add(rp.permiso.codigo);
        }
      }
    }

    return {
      idUsuario: usuario.idUsuario,
      nombres: usuario.nombres,
      apellidoPaterno: usuario.apellidoPaterno,
      apellidoMaterno: usuario.apellidoMaterno,
      ci: usuario.ci,
      correo: usuario.correo,
      usuario: usuario.usuario,
      telefono: usuario.telefono,
      fotoPerfil: usuario.fotoPerfil,
      fechaNac: usuario.fechaNac,
      estado: usuario.estado,
      roles: Array.from(rolesSet),
      permisos: Array.from(permisosSet),
    };
  }
}
