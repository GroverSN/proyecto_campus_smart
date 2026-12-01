import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { AuthenticatedUser } from '../../../common/decorators/current-user.decorator';
import { normalizeStatus } from '../../../common/utils/status.util';
import { ArchivoLeccion } from '../archivos-leccion/entities/archivo-leccion.entity';
import { CourseAccessService } from '../cursos/course-access.service';
import { Modulo } from '../modulos/entities/modulo.entity';
import { CursoSkillGenera } from '../skills/entities/curso-skill-genera.entity';
import {
  CreateLeccionDto,
  ReorderLeccionesDto,
  UpdateLeccionDto,
} from './dto/leccion.dto';
import { Leccion } from './entities/leccion.entity';

@Injectable()
export class LeccionesService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly accessService: CourseAccessService,
    @InjectRepository(Leccion)
    private readonly leccionRepo: Repository<Leccion>,
    @InjectRepository(Modulo)
    private readonly moduloRepo: Repository<Modulo>,
    @InjectRepository(ArchivoLeccion)
    private readonly archivoRepo: Repository<ArchivoLeccion>,
    @InjectRepository(CursoSkillGenera)
    private readonly generaRepo: Repository<CursoSkillGenera>,
  ) {}

  async findByModulo(user: AuthenticatedUser, idModulo: number) {
    const modulo = await this.moduloRepo.findOne({ where: { idModulo } });
    if (!modulo) {
      throw new NotFoundException('Modulo no encontrado.');
    }
    await this.accessService.assertCanAccessCourseContent(user, modulo.idCurso);

    return this.leccionRepo.find({
      where: { idModulo },
      order: { orden: 'ASC' },
    });
  }

  async findOne(user: AuthenticatedUser, idLeccion: number) {
    const leccion = await this.leccionRepo.findOne({
      where: { idLeccion },
      relations: [
        'modulo',
        'modulo.curso',
        'archivos',
        'skillsGenera',
        'skillsGenera.skill',
      ],
    });
    if (!leccion) {
      throw new NotFoundException('Leccion no encontrada.');
    }

    await this.accessService.assertCanAccessCourseContent(
      user,
      leccion.modulo.idCurso,
    );

    const archivos = [...(leccion.archivos ?? [])]
      .filter((a) => normalizeStatus(a.estado) === 'activo')
      .sort((a, b) => a.orden - b.orden)
      .map((a) => ({
        idArchivo: a.idArchivo,
        titulo: a.titulo,
        descripcion: a.descripcion,
        nombreOriginal: a.nombreOriginal,
        tipo: a.tipo,
        tamano: a.tamano,
        orden: a.orden,
        estado: a.estado,
        fecha: a.fecha,
        idLeccion: a.idLeccion,
      }));

    return {
      idLeccion: leccion.idLeccion,
      titulo: leccion.titulo,
      descripcion: leccion.descripcion,
      orden: leccion.orden,
      introduccion: leccion.introduccion,
      idModulo: leccion.idModulo,
      modulo: {
        idModulo: leccion.modulo.idModulo,
        titulo: leccion.modulo.titulo,
        idCurso: leccion.modulo.idCurso,
        tituloCurso: leccion.modulo.curso?.titulo ?? '',
      },
      archivos,
      skillsGenera: (leccion.skillsGenera ?? []).map((sg) => ({
        idSkill: sg.idSkill,
        nombre: sg.skill?.nombre ?? '',
        categoria: sg.skill?.categoria ?? null,
      })),
    };
  }

  async create(
    idModulo: number,
    dto: CreateLeccionDto,
    actor: AuthenticatedUser,
  ) {
    const modulo = await this.moduloRepo.findOne({ where: { idModulo } });
    if (!modulo) {
      throw new NotFoundException('Modulo no encontrado.');
    }
    await this.accessService.assertCanManageCourse(actor, modulo.idCurso);

    let orden = dto.orden;
    if (!orden) {
      const maxResult = await this.leccionRepo
        .createQueryBuilder('l')
        .select('COALESCE(MAX(l.orden), 0)', 'maxOrden')
        .where('l.idModulo = :idModulo', { idModulo })
        .getRawOne<{ maxOrden: string }>();
      orden = Number(maxResult?.maxOrden ?? 0) + 1;
    } else {
      const collision = await this.leccionRepo.findOne({
        where: { idModulo, orden },
      });
      if (collision) {
        throw new ConflictException(
          `Ya existe una leccion en la posicion ${orden} para este modulo.`,
        );
      }
    }

    return this.leccionRepo.save(
      this.leccionRepo.create({
        titulo: dto.titulo.trim(),
        descripcion: dto.descripcion?.trim() || null,
        introduccion: dto.introduccion?.trim() || null,
        orden,
        idModulo,
      }),
    );
  }

  async update(
    idLeccion: number,
    dto: UpdateLeccionDto,
    actor: AuthenticatedUser,
  ) {
    const leccion = await this.leccionRepo.findOne({
      where: { idLeccion },
      relations: ['modulo'],
    });
    if (!leccion) {
      throw new NotFoundException('Leccion no encontrada.');
    }
    await this.accessService.assertCanManageCourse(
      actor,
      leccion.modulo.idCurso,
    );

    if (dto.orden !== undefined && dto.orden !== leccion.orden) {
      const targetOrden = dto.orden;
      await this.dataSource.transaction(async (manager) => {
        const repo = manager.getRepository(Leccion);
        const existingAtTarget = await repo.findOne({
          where: { idModulo: leccion.idModulo, orden: targetOrden },
        });
        if (existingAtTarget) {
          const oldOrden = leccion.orden;
          await repo.update(
            { idLeccion: existingAtTarget.idLeccion },
            { orden: -999999 },
          );
          await repo.update({ idLeccion }, { orden: targetOrden });
          await repo.update(
            { idLeccion: existingAtTarget.idLeccion },
            { orden: oldOrden },
          );
        } else {
          await repo.update({ idLeccion }, { orden: targetOrden });
        }
      });
      leccion.orden = targetOrden;
    }

    if (dto.titulo !== undefined) leccion.titulo = dto.titulo.trim();
    if (dto.descripcion !== undefined)
      leccion.descripcion = dto.descripcion?.trim() || null;
    if (dto.introduccion !== undefined)
      leccion.introduccion = dto.introduccion?.trim() || null;

    await this.leccionRepo.save(leccion);
    return this.leccionRepo.findOneOrFail({ where: { idLeccion } });
  }

  async reorder(
    idModulo: number,
    dto: ReorderLeccionesDto,
    actor: AuthenticatedUser,
  ) {
    const modulo = await this.moduloRepo.findOne({ where: { idModulo } });
    if (!modulo) {
      throw new NotFoundException('Modulo no encontrado.');
    }
    await this.accessService.assertCanManageCourse(actor, modulo.idCurso);

    const lecciones = await this.leccionRepo.find({ where: { idModulo } });
    const existingIds = new Set(lecciones.map((l) => l.idLeccion));
    if (
      dto.leccionesIds.length !== lecciones.length ||
      dto.leccionesIds.some((id) => !existingIds.has(id))
    ) {
      throw new BadRequestException(
        'La lista debe incluir exactamente las lecciones del modulo.',
      );
    }

    await this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(Leccion);
      for (let i = 0; i < dto.leccionesIds.length; i++) {
        await repo.update(
          { idLeccion: dto.leccionesIds[i] },
          { orden: -(i + 1) },
        );
      }
      for (let i = 0; i < dto.leccionesIds.length; i++) {
        await repo.update({ idLeccion: dto.leccionesIds[i] }, { orden: i + 1 });
      }
    });

    return this.leccionRepo.find({
      where: { idModulo },
      order: { orden: 'ASC' },
    });
  }

  async remove(idLeccion: number, actor: AuthenticatedUser) {
    const leccion = await this.leccionRepo.findOne({
      where: { idLeccion },
      relations: ['modulo'],
    });
    if (!leccion) {
      throw new NotFoundException('Leccion no encontrada.');
    }
    await this.accessService.assertCanManageCourse(
      actor,
      leccion.modulo.idCurso,
    );

    const archivosCount = await this.archivoRepo.count({
      where: { idLeccion },
    });
    if (archivosCount > 0) {
      throw new BadRequestException(
        'Elimina primero los archivos PDF asociados a esta leccion.',
      );
    }

    await this.dataSource.transaction(async (manager) => {
      await manager.getRepository(CursoSkillGenera).delete({ idLeccion });
      await manager.getRepository(Leccion).delete({ idLeccion });
    });

    return { message: 'Leccion eliminada correctamente.' };
  }
}
