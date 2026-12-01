import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RolPermiso } from '../../roles/entities/rol-permiso.entity';
import { CreatePermisoDto, UpdatePermisoDto } from './dto/permiso.dto';
import { Permiso } from './entities/permiso.entity';

@Injectable()
export class PermisosService {
  constructor(
    @InjectRepository(Permiso)
    private readonly permisoRepo: Repository<Permiso>,
    @InjectRepository(RolPermiso)
    private readonly rolPermisoRepo: Repository<RolPermiso>,
  ) {}

  findAll() {
    return this.permisoRepo.find({ order: { modulo: 'ASC', codigo: 'ASC' } });
  }

  async findOne(idPermiso: number) {
    const permiso = await this.permisoRepo.findOne({ where: { idPermiso } });
    if (!permiso) {
      throw new NotFoundException('Permiso no encontrado.');
    }
    return permiso;
  }

  async create(dto: CreatePermisoDto) {
    const codigo = dto.codigo.trim().toUpperCase();
    const existing = await this.permisoRepo.findOne({ where: { codigo } });
    if (existing) {
      throw new ConflictException('Ya existe un permiso con ese codigo.');
    }
    return this.permisoRepo.save(
      this.permisoRepo.create({
        codigo,
        descripcion: dto.descripcion?.trim() || null,
        modulo: dto.modulo?.trim() || null,
        estado: dto.estado ?? 'activo',
      }),
    );
  }

  async update(idPermiso: number, dto: UpdatePermisoDto) {
    const permiso = await this.findOne(idPermiso);
    if (dto.descripcion !== undefined)
      permiso.descripcion = dto.descripcion?.trim() || null;
    if (dto.modulo !== undefined) permiso.modulo = dto.modulo?.trim() || null;
    if (dto.estado !== undefined) permiso.estado = dto.estado;
    return this.permisoRepo.save(permiso);
  }

  async remove(idPermiso: number) {
    await this.findOne(idPermiso);
    const assignedCount = await this.rolPermisoRepo.count({
      where: { idPermiso },
    });
    if (assignedCount > 0) {
      throw new BadRequestException(
        'No se puede eliminar un permiso asignado a roles. Desactivalo o quitalo de los roles primero.',
      );
    }
    await this.permisoRepo.delete({ idPermiso });
    return { message: 'Permiso eliminado correctamente.' };
  }
}
