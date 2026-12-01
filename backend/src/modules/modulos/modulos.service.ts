import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { AuthenticatedUser } from '../../../common/decorators/current-user.decorator';
import { CourseAccessService } from '../cursos/course-access.service';
import { Leccion } from '../lecciones/entities/leccion.entity';
import {
  CreateModuloDto,
  ReorderModulosDto,
  UpdateModuloDto,
} from './dto/modulo.dto';
import { Modulo } from './entities/modulo.entity';

@Injectable()
export class ModulosService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly accessService: CourseAccessService,
    @InjectRepository(Modulo)
    private readonly moduloRepo: Repository<Modulo>,
    @InjectRepository(Leccion)
    private readonly leccionRepo: Repository<Leccion>,
  ) {}

  async findByCurso(user: AuthenticatedUser, idCurso: number) {
    const canManage = await this.accessService.canManageCourse(user, idCurso);
    if (!canManage) {
      await this.accessService.assertCanAccessCourseContent(user, idCurso);
    }
    return this.moduloRepo.find({
      where: { idCurso },
      order: { orden: 'ASC' },
    });
  }

  async findOne(user: AuthenticatedUser, idModulo: number) {
    const modulo = await this.moduloRepo.findOne({
      where: { idModulo },
      relations: ['lecciones'],
    });
    if (!modulo) {
      throw new NotFoundException('Modulo no encontrado.');
    }
    await this.accessService.assertCanAccessCourseContent(user, modulo.idCurso);

    return {
      ...modulo,
      lecciones: [...(modulo.lecciones ?? [])].sort(
        (a, b) => a.orden - b.orden,
      ),
    };
  }

  async create(
    idCurso: number,
    dto: CreateModuloDto,
    actor: AuthenticatedUser,
  ) {
    await this.accessService.assertCanManageCourse(actor, idCurso);

    let orden = dto.orden;
    if (!orden) {
      const maxResult = await this.moduloRepo
        .createQueryBuilder('m')
        .select('COALESCE(MAX(m.orden), 0)', 'maxOrden')
        .where('m.idCurso = :idCurso', { idCurso })
        .getRawOne<{ maxOrden: string }>();
      orden = Number(maxResult?.maxOrden ?? 0) + 1;
    } else {
      const collision = await this.moduloRepo.findOne({
        where: { idCurso, orden },
      });
      if (collision) {
        throw new ConflictException(
          `Ya existe un modulo en la posicion ${orden} para este curso.`,
        );
      }
    }

    return this.moduloRepo.save(
      this.moduloRepo.create({
        titulo: dto.titulo.trim(),
        descripcion: dto.descripcion?.trim() || null,
        orden,
        idCurso,
      }),
    );
  }

  async update(
    idModulo: number,
    dto: UpdateModuloDto,
    actor: AuthenticatedUser,
  ) {
    const modulo = await this.moduloRepo.findOne({ where: { idModulo } });
    if (!modulo) {
      throw new NotFoundException('Modulo no encontrado.');
    }
    await this.accessService.assertCanManageCourse(actor, modulo.idCurso);

    if (dto.orden !== undefined && dto.orden !== modulo.orden) {
      const targetOrden = dto.orden;
      await this.dataSource.transaction(async (manager) => {
        const repo = manager.getRepository(Modulo);
        const existingAtTarget = await repo.findOne({
          where: { idCurso: modulo.idCurso, orden: targetOrden },
        });
        if (existingAtTarget) {
          const oldOrden = modulo.orden;
          await repo.update(
            { idModulo: existingAtTarget.idModulo },
            { orden: -999999 },
          );
          await repo.update({ idModulo }, { orden: targetOrden });
          await repo.update(
            { idModulo: existingAtTarget.idModulo },
            { orden: oldOrden },
          );
        } else {
          await repo.update({ idModulo }, { orden: targetOrden });
        }
      });
      modulo.orden = targetOrden;
    }

    if (dto.titulo !== undefined) modulo.titulo = dto.titulo.trim();
    if (dto.descripcion !== undefined)
      modulo.descripcion = dto.descripcion?.trim() || null;

    await this.moduloRepo.save(modulo);
    return this.moduloRepo.findOneOrFail({ where: { idModulo } });
  }

  async reorder(
    idCurso: number,
    dto: ReorderModulosDto,
    actor: AuthenticatedUser,
  ) {
    await this.accessService.assertCanManageCourse(actor, idCurso);
    const modulos = await this.moduloRepo.find({ where: { idCurso } });
    const existingIds = new Set(modulos.map((m) => m.idModulo));
    if (
      dto.modulosIds.length !== modulos.length ||
      dto.modulosIds.some((id) => !existingIds.has(id))
    ) {
      throw new BadRequestException(
        'La lista de modulos debe incluir exactamente los modulos del curso.',
      );
    }

    await this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(Modulo);
      for (let i = 0; i < dto.modulosIds.length; i++) {
        await repo.update({ idModulo: dto.modulosIds[i] }, { orden: -(i + 1) });
      }
      for (let i = 0; i < dto.modulosIds.length; i++) {
        await repo.update({ idModulo: dto.modulosIds[i] }, { orden: i + 1 });
      }
    });

    return this.moduloRepo.find({
      where: { idCurso },
      order: { orden: 'ASC' },
    });
  }

  async remove(idModulo: number, actor: AuthenticatedUser) {
    const modulo = await this.moduloRepo.findOne({ where: { idModulo } });
    if (!modulo) {
      throw new NotFoundException('Modulo no encontrado.');
    }
    await this.accessService.assertCanManageCourse(actor, modulo.idCurso);

    const lessonsCount = await this.leccionRepo.count({ where: { idModulo } });
    if (lessonsCount > 0) {
      throw new BadRequestException(
        'Elimina primero las lecciones asociadas a este modulo.',
      );
    }

    await this.moduloRepo.delete({ idModulo });
    return { message: 'Modulo eliminado correctamente.' };
  }
}
