import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { Permiso } from '../../permisos/entities/permiso.entity';
import { UsuarioRol } from '../../usuarios/entities/usuario-rol.entity';
import { AssignPermisosDto, CreateRolDto, UpdateRolDto } from './dto/rol.dto';
import { RolPermiso } from './entities/rol-permiso.entity';
import { Rol } from './entities/rol.entity';

@Injectable()
export class RolesService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Rol)
    private readonly rolRepo: Repository<Rol>,
    @InjectRepository(Permiso)
    private readonly permisoRepo: Repository<Permiso>,
    @InjectRepository(RolPermiso)
    private readonly rolPermisoRepo: Repository<RolPermiso>,
    @InjectRepository(UsuarioRol)
    private readonly usuarioRolRepo: Repository<UsuarioRol>,
  ) {}

  async findAll() {
    const roles = await this.rolRepo.find({
      relations: ['rolPermisos', 'rolPermisos.permiso'],
      order: { idRol: 'ASC' },
    });
    return roles.map((r) => this.serializeRol(r));
  }

  async findOne(idRol: number) {
    const rol = await this.rolRepo.findOne({
      where: { idRol },
      relations: ['rolPermisos', 'rolPermisos.permiso'],
    });
    if (!rol) {
      throw new NotFoundException('Rol no encontrado.');
    }
    return this.serializeRol(rol);
  }

  async create(dto: CreateRolDto) {
    const existing = await this.rolRepo.findOne({
      where: { nombre: dto.nombre.trim() },
    });
    if (existing) {
      throw new ConflictException('Ya existe un rol con ese nombre.');
    }
    const saved = await this.rolRepo.save(
      this.rolRepo.create({
        nombre: dto.nombre.trim(),
        descripcion: dto.descripcion?.trim() || null,
        estado: dto.estado ?? 'activo',
      }),
    );
    return this.findOne(saved.idRol);
  }

  async update(idRol: number, dto: UpdateRolDto) {
    const rol = await this.rolRepo.findOne({ where: { idRol } });
    if (!rol) {
      throw new NotFoundException('Rol no encontrado.');
    }
    if (dto.nombre !== undefined) rol.nombre = dto.nombre.trim();
    if (dto.descripcion !== undefined)
      rol.descripcion = dto.descripcion?.trim() || null;
    if (dto.estado !== undefined) rol.estado = dto.estado;

    await this.rolRepo.save(rol);
    return this.findOne(idRol);
  }

  async remove(idRol: number) {
    const rol = await this.rolRepo.findOne({ where: { idRol } });
    if (!rol) {
      throw new NotFoundException('Rol no encontrado.');
    }
    const assignedCount = await this.usuarioRolRepo.count({ where: { idRol } });
    if (assignedCount > 0) {
      throw new BadRequestException(
        'No se puede eliminar un rol asignado a usuarios. Desactivalo o reasigna a los usuarios primero.',
      );
    }
    await this.dataSource.transaction(async (manager) => {
      await manager.getRepository(RolPermiso).delete({ idRol });
      await manager.getRepository(Rol).delete({ idRol });
    });
    return { message: 'Rol eliminado correctamente.' };
  }

  async assignPermisos(idRol: number, dto: AssignPermisosDto) {
    const rol = await this.rolRepo.findOne({ where: { idRol } });
    if (!rol) {
      throw new NotFoundException('Rol no encontrado.');
    }

    const uniqueIds = Array.from(new Set(dto.permisosIds));
    const permisos =
      uniqueIds.length > 0
        ? await this.permisoRepo.findBy({ idPermiso: In(uniqueIds) })
        : [];
    if (permisos.length !== uniqueIds.length) {
      throw new BadRequestException('Uno o mas permisos indicados no existen.');
    }

    await this.dataSource.transaction(async (manager) => {
      const rpRepo = manager.getRepository(RolPermiso);
      await rpRepo.delete({ idRol });
      for (const p of permisos) {
        await rpRepo.save(rpRepo.create({ idRol, idPermiso: p.idPermiso }));
      }
    });

    return this.findOne(idRol);
  }

  private serializeRol(rol: Rol) {
    return {
      idRol: rol.idRol,
      nombre: rol.nombre,
      descripcion: rol.descripcion,
      estado: rol.estado,
      permisos: (rol.rolPermisos ?? [])
        .map((rp) => rp.permiso)
        .filter(Boolean)
        .map((p) => ({
          idPermiso: p.idPermiso,
          codigo: p.codigo,
          descripcion: p.descripcion,
          modulo: p.modulo,
          estado: p.estado,
        })),
    };
  }
}
