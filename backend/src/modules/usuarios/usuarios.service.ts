import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { DataSource, In, Repository } from 'typeorm';
import { isActiveStatus } from '../../../common/utils/status.util';
import { Rol } from '../../roles/entities/rol.entity';
import {
  AssignRolesDto,
  CreateUsuarioDto,
  UpdateEstadoUsuarioDto,
  UpdateProfileDto,
  UpdateUsuarioAdminDto,
} from './dto/usuario.dto';
import { UsuarioRol } from './entities/usuario-rol.entity';
import { Usuario } from './entities/usuario.entity';

@Injectable()
export class UsuariosService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Usuario)
    private readonly usuarioRepo: Repository<Usuario>,
    @InjectRepository(Rol)
    private readonly rolRepo: Repository<Rol>,
    @InjectRepository(UsuarioRol)
    private readonly usuarioRolRepo: Repository<UsuarioRol>,
  ) {}

  async findAll(params: { q?: string; estado?: string; page?: number; limit?: number }) {
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(50, Math.max(1, params.limit ?? 20));

    const qb = this.usuarioRepo
      .createQueryBuilder('u')
      .leftJoinAndSelect('u.usuarioRoles', 'ur')
      .leftJoinAndSelect('ur.rol', 'r')
      .orderBy('u.idUsuario', 'ASC');

    if (params.q?.trim()) {
      const search = `%${params.q.trim().toLowerCase()}%`;
      qb.andWhere(
        '(LOWER(u.nombres) LIKE :search OR LOWER(u.apellidoPaterno) LIKE :search OR LOWER(u.correo) LIKE :search OR LOWER(u.usuario) LIKE :search OR LOWER(u.ci) LIKE :search)',
        { search },
      );
    }

    if (params.estado?.trim()) {
      qb.andWhere('LOWER(u.estado) = :estado', {
        estado: params.estado.trim().toLowerCase(),
      });
    }

    const [items, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      items: items.map((u) => this.serializeUsuario(u)),
      total,
      page,
      limit,
    };
  }

  async findOne(idUsuario: number) {
    const user = await this.usuarioRepo.findOne({
      where: { idUsuario },
      relations: [
        'usuarioRoles',
        'usuarioRoles.rol',
        'usuarioRoles.rol.rolPermisos',
        'usuarioRoles.rol.rolPermisos.permiso',
      ],
    });
    if (!user) {
      throw new NotFoundException('Usuario no encontrado.');
    }
    return this.serializeUsuario(user);
  }

  async create(dto: CreateUsuarioDto, actorId: number) {
    const correo = dto.correo.trim().toLowerCase();
    const username = dto.usuario.trim();
    const ci = dto.ci.trim();

    const duplicate = await this.usuarioRepo.findOne({
      where: [{ correo }, { usuario: username }, { ci }],
    });
    if (duplicate) {
      throw new ConflictException(
        'Ya existe un usuario con ese correo, usuario o CI.',
      );
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const createdId = await this.dataSource.transaction(async (manager) => {
      const userRepo = manager.getRepository(Usuario);
      const rolRepo = manager.getRepository(Rol);
      const urRepo = manager.getRepository(UsuarioRol);

      const saved = await userRepo.save(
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
          estado: dto.estado ?? 'activo',
        }),
      );

      let rolesToAssign: Rol[] = [];
      if (dto.rolesIds && dto.rolesIds.length > 0) {
        rolesToAssign = await rolRepo.findBy({ idRol: In(dto.rolesIds) });
        if (rolesToAssign.length !== new Set(dto.rolesIds).size) {
          throw new BadRequestException('Uno o mas roles indicados no existen.');
        }
      } else {
        const defaultRole = await rolRepo.findOne({
          where: { nombre: 'Estudiante-Docente' },
        });
        if (defaultRole) rolesToAssign = [defaultRole];
      }

      for (const rol of rolesToAssign) {
        await urRepo.save(
          urRepo.create({
            idUsuario: saved.idUsuario,
            idRol: rol.idRol,
            fecha: new Date(),
            idAsignador: actorId,
          }),
        );
      }

      return saved.idUsuario;
    });

    return this.findOne(createdId);
  }

  async updateMe(idUsuario: number, dto: UpdateProfileDto) {
    const user = await this.usuarioRepo.findOne({ where: { idUsuario } });
    if (!user) {
      throw new NotFoundException('Usuario no encontrado.');
    }

    if (dto.nombres !== undefined) user.nombres = dto.nombres.trim();
    if (dto.apellidoPaterno !== undefined)
      user.apellidoPaterno = dto.apellidoPaterno.trim();
    if (dto.apellidoMaterno !== undefined)
      user.apellidoMaterno = dto.apellidoMaterno?.trim() || null;
    if (dto.telefono !== undefined)
      user.telefono = dto.telefono?.trim() || null;
    if (dto.fotoPerfil !== undefined)
      user.fotoPerfil = dto.fotoPerfil?.trim() || null;
    if (dto.fechaNac !== undefined) user.fechaNac = dto.fechaNac || null;

    await this.usuarioRepo.save(user);
    return this.findOne(idUsuario);
  }

  async updateAdmin(idUsuario: number, dto: UpdateUsuarioAdminDto) {
    const user = await this.usuarioRepo.findOne({ where: { idUsuario } });
    if (!user) {
      throw new NotFoundException('Usuario no encontrado.');
    }

    if (dto.correo !== undefined) user.correo = dto.correo.trim().toLowerCase();
    if (dto.usuario !== undefined) user.usuario = dto.usuario.trim();
    if (dto.ci !== undefined) user.ci = dto.ci.trim();
    if (dto.nombres !== undefined) user.nombres = dto.nombres.trim();
    if (dto.apellidoPaterno !== undefined)
      user.apellidoPaterno = dto.apellidoPaterno.trim();
    if (dto.apellidoMaterno !== undefined)
      user.apellidoMaterno = dto.apellidoMaterno?.trim() || null;
    if (dto.telefono !== undefined)
      user.telefono = dto.telefono?.trim() || null;
    if (dto.fotoPerfil !== undefined)
      user.fotoPerfil = dto.fotoPerfil?.trim() || null;
    if (dto.fechaNac !== undefined) user.fechaNac = dto.fechaNac || null;

    await this.usuarioRepo.save(user);
    return this.findOne(idUsuario);
  }

  async updateEstado(
    idUsuario: number,
    dto: UpdateEstadoUsuarioDto,
    actorId: number,
  ) {
    const user = await this.usuarioRepo.findOne({ where: { idUsuario } });
    if (!user) {
      throw new NotFoundException('Usuario no encontrado.');
    }
    if (idUsuario === actorId && dto.estado !== 'activo') {
      throw new BadRequestException(
        'No puedes suspender o desactivar tu propia cuenta activa.',
      );
    }
    user.estado = dto.estado;
    await this.usuarioRepo.save(user);
    return this.findOne(idUsuario);
  }

  async assignRoles(
    idUsuario: number,
    dto: AssignRolesDto,
    actorId: number,
  ) {
    const user = await this.usuarioRepo.findOne({ where: { idUsuario } });
    if (!user) {
      throw new NotFoundException('Usuario no encontrado.');
    }

    const uniqueRoleIds = Array.from(new Set(dto.rolesIds));
    if (uniqueRoleIds.length === 0) {
      throw new BadRequestException('El usuario debe tener al menos un rol.');
    }

    const roles = await this.rolRepo.findBy({ idRol: In(uniqueRoleIds) });
    if (roles.length !== uniqueRoleIds.length) {
      throw new BadRequestException('Uno o mas roles especificados no existen.');
    }

    await this.dataSource.transaction(async (manager) => {
      const urRepo = manager.getRepository(UsuarioRol);
      await urRepo.delete({ idUsuario });
      for (const rol of roles) {
        await urRepo.save(
          urRepo.create({
            idUsuario,
            idRol: rol.idRol,
            fecha: new Date(),
            idAsignador: actorId,
          }),
        );
      }
    });

    return this.findOne(idUsuario);
  }

  private serializeUsuario(user: Usuario) {
    const roles = (user.usuarioRoles ?? [])
      .filter((ur) => ur.rol && isActiveStatus(ur.rol.estado))
      .map((ur) => ({
        idRol: ur.rol.idRol,
        nombre: ur.rol.nombre,
        descripcion: ur.rol.descripcion,
      }));

    const permisosMap = new Map<string, { idPermiso: number; codigo: string }>();
    for (const ur of user.usuarioRoles ?? []) {
      if (!ur.rol || !isActiveStatus(ur.rol.estado)) continue;
      for (const rp of ur.rol.rolPermisos ?? []) {
        if (rp.permiso && isActiveStatus(rp.permiso.estado)) {
          permisosMap.set(rp.permiso.codigo, {
            idPermiso: rp.permiso.idPermiso,
            codigo: rp.permiso.codigo,
          });
        }
      }
    }

    return {
      idUsuario: user.idUsuario,
      nombres: user.nombres,
      apellidoPaterno: user.apellidoPaterno,
      apellidoMaterno: user.apellidoMaterno,
      ci: user.ci,
      correo: user.correo,
      usuario: user.usuario,
      telefono: user.telefono,
      fotoPerfil: user.fotoPerfil,
      fechaNac: user.fechaNac,
      estado: user.estado,
      roles,
      permisos: Array.from(permisosMap.values()).map((p) => p.codigo),
    };
  }
}
