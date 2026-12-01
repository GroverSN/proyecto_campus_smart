import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthenticatedUser } from '../../../common/decorators/current-user.decorator';
import { normalizeStatus } from '../../../common/utils/status.util';
import { CourseAccessService } from '../cursos/course-access.service';
import { Curso } from '../cursos/entities/curso.entity';
import { Inscripcion } from './entities/inscripcion.entity';

@Injectable()
export class InscripcionesService {
  constructor(
    private readonly accessService: CourseAccessService,
    @InjectRepository(Inscripcion)
    private readonly inscripcionRepo: Repository<Inscripcion>,
    @InjectRepository(Curso)
    private readonly cursoRepo: Repository<Curso>,
  ) {}

  async requestEnrollment(user: AuthenticatedUser, idCurso: number) {
    const curso = await this.cursoRepo.findOne({ where: { idCurso } });
    if (!curso) {
      throw new NotFoundException('Curso no encontrado.');
    }
    if (normalizeStatus(curso.estado) !== 'publicado') {
      throw new BadRequestException(
        'Solo puedes solicitar inscripcion a cursos publicados.',
      );
    }

    const isStaff = await this.accessService.isCourseStaff(
      user.idUsuario,
      idCurso,
    );
    if (isStaff) {
      throw new BadRequestException(
        'Ya eres creador o colaborador de este curso.',
      );
    }

    const existing = await this.inscripcionRepo.findOne({
      where: { idUsuario: user.idUsuario, idCurso },
    });

    if (existing) {
      const currentState = normalizeStatus(existing.estado);
      if (currentState === 'pendiente') {
        throw new ConflictException(
          'Ya tienes una solicitud de inscripcion pendiente para este curso.',
        );
      }
      if (currentState === 'aprobada') {
        throw new ConflictException('Ya te encuentras inscrito en este curso.');
      }

      // Permite volver a solicitar si fue rechazada o cancelada sin violar UNIQUE(id_usuario, id_curso)
      existing.estado = 'pendiente';
      existing.fechaSolicitud = new Date();
      existing.fechaAprobacion = null;
      await this.inscripcionRepo.save(existing);
      return this.findOne(user, existing.idInscripcion);
    }

    const saved = await this.inscripcionRepo.save(
      this.inscripcionRepo.create({
        idUsuario: user.idUsuario,
        idCurso,
        estado: 'pendiente',
        fechaSolicitud: new Date(),
        fechaAprobacion: null,
      }),
    );

    return this.findOne(user, saved.idInscripcion);
  }

  async findMine(user: AuthenticatedUser) {
    const list = await this.inscripcionRepo.find({
      where: { idUsuario: user.idUsuario },
      relations: ['curso'],
      order: { fechaSolicitud: 'DESC' },
    });
    return list.map((item) => this.serialize(item));
  }

  async findAll(
    user: AuthenticatedUser,
    params: { estado?: string; idCurso?: number; page?: number; limit?: number },
  ) {
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(50, Math.max(1, params.limit ?? 20));
    const hasGlobalPerm =
      (user.permisos ?? []).includes('INSCRIPCION_GESTIONAR') ||
      (user.roles ?? []).includes('Admin_Kardex');

    const qb = this.inscripcionRepo
      .createQueryBuilder('i')
      .leftJoinAndSelect('i.curso', 'c')
      .leftJoinAndSelect('i.usuario', 'u')
      .orderBy('i.fechaSolicitud', 'DESC');

    if (!hasGlobalPerm) {
      qb.andWhere(
        'EXISTS (SELECT 1 FROM usuario_curso uc WHERE uc.id_curso = i.id_curso AND uc.id_usuario = :actorId)',
        { actorId: user.idUsuario },
      );
    }

    if (params.estado?.trim()) {
      qb.andWhere('LOWER(i.estado) = :estado', {
        estado: normalizeStatus(params.estado),
      });
    }

    if (params.idCurso) {
      qb.andWhere('i.idCurso = :idCurso', { idCurso: params.idCurso });
    }

    const [items, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      items: items.map((i) => this.serialize(i)),
      total,
      page,
      limit,
    };
  }

  async findOne(user: AuthenticatedUser, idInscripcion: number) {
    const inscripcion = await this.inscripcionRepo.findOne({
      where: { idInscripcion },
      relations: ['curso', 'usuario'],
    });
    if (!inscripcion) {
      throw new NotFoundException('Inscripcion no encontrada.');
    }

    const canManage = await this.canManageEnrollment(user, inscripcion.idCurso);
    if (inscripcion.idUsuario !== user.idUsuario && !canManage) {
      throw new ForbiddenException(
        'No tienes permiso para ver esta inscripcion.',
      );
    }

    return this.serialize(inscripcion);
  }

  async approve(user: AuthenticatedUser, idInscripcion: number) {
    const inscripcion = await this.inscripcionRepo.findOne({
      where: { idInscripcion },
      relations: ['curso', 'usuario'],
    });
    if (!inscripcion) {
      throw new NotFoundException('Inscripcion no encontrada.');
    }

    const canManage = await this.canManageEnrollment(user, inscripcion.idCurso);
    if (!canManage) {
      throw new ForbiddenException(
        'No tienes permisos para aprobar inscripciones.',
      );
    }

    if (normalizeStatus(inscripcion.estado) === 'aprobada') {
      throw new BadRequestException('La inscripcion ya esta aprobada.');
    }

    inscripcion.estado = 'aprobada';
    inscripcion.fechaAprobacion = new Date();
    await this.inscripcionRepo.save(inscripcion);
    return this.serialize(inscripcion);
  }

  async reject(user: AuthenticatedUser, idInscripcion: number) {
    const inscripcion = await this.inscripcionRepo.findOne({
      where: { idInscripcion },
      relations: ['curso', 'usuario'],
    });
    if (!inscripcion) {
      throw new NotFoundException('Inscripcion no encontrada.');
    }

    const canManage = await this.canManageEnrollment(user, inscripcion.idCurso);
    if (!canManage) {
      throw new ForbiddenException(
        'No tienes permisos para rechazar inscripciones.',
      );
    }

    if (normalizeStatus(inscripcion.estado) === 'cancelada') {
      throw new BadRequestException(
        'No se puede rechazar una inscripcion cancelada por el estudiante.',
      );
    }

    inscripcion.estado = 'rechazada';
    inscripcion.fechaAprobacion = null;
    await this.inscripcionRepo.save(inscripcion);
    return this.serialize(inscripcion);
  }

  async cancel(user: AuthenticatedUser, idInscripcion: number) {
    const inscripcion = await this.inscripcionRepo.findOne({
      where: { idInscripcion },
      relations: ['curso', 'usuario'],
    });
    if (!inscripcion) {
      throw new NotFoundException('Inscripcion no encontrada.');
    }

    const canManage = await this.canManageEnrollment(user, inscripcion.idCurso);
    if (inscripcion.idUsuario !== user.idUsuario && !canManage) {
      throw new ForbiddenException(
        'Solo el estudiante titular o administracion pueden cancelar esta inscripcion.',
      );
    }

    if (normalizeStatus(inscripcion.estado) === 'cancelada') {
      throw new BadRequestException('La inscripcion ya fue cancelada.');
    }

    inscripcion.estado = 'cancelada';
    await this.inscripcionRepo.save(inscripcion);
    return this.serialize(inscripcion);
  }

  private async canManageEnrollment(
    user: AuthenticatedUser,
    idCurso: number,
  ): Promise<boolean> {
    if (
      (user.permisos ?? []).includes('INSCRIPCION_GESTIONAR') ||
      (user.roles ?? []).includes('Admin_Kardex')
    ) {
      return true;
    }
    return this.accessService.isCourseStaff(user.idUsuario, idCurso);
  }

  private serialize(i: Inscripcion) {
    return {
      idInscripcion: i.idInscripcion,
      fechaSolicitud: i.fechaSolicitud,
      fechaAprobacion: i.fechaAprobacion,
      estado: i.estado,
      idUsuario: i.idUsuario,
      idCurso: i.idCurso,
      curso: i.curso
        ? {
            idCurso: i.curso.idCurso,
            titulo: i.curso.titulo,
            estado: i.curso.estado,
            semestreRecomendado: i.curso.semestreRecomendado,
          }
        : undefined,
      usuario: i.usuario
        ? {
            idUsuario: i.usuario.idUsuario,
            nombres: i.usuario.nombres,
            apellidoPaterno: i.usuario.apellidoPaterno,
            apellidoMaterno: i.usuario.apellidoMaterno,
            correo: i.usuario.correo,
            ci: i.usuario.ci,
          }
        : undefined,
    };
  }
}
