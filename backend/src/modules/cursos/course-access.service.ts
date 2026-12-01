import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthenticatedUser } from '../../../common/decorators/current-user.decorator';
import { normalizeStatus } from '../../../common/utils/status.util';
import { Inscripcion } from '../../inscripciones/entities/inscripcion.entity';
import { Curso } from './entities/curso.entity';
import { UsuarioCurso } from './entities/usuario-curso.entity';

@Injectable()
export class CourseAccessService {
  constructor(
    @InjectRepository(Curso)
    private readonly cursoRepo: Repository<Curso>,
    @InjectRepository(UsuarioCurso)
    private readonly usuarioCursoRepo: Repository<UsuarioCurso>,
    @InjectRepository(Inscripcion)
    private readonly inscripcionRepo: Repository<Inscripcion>,
  ) {}

  hasAdminContentPermission(user: AuthenticatedUser): boolean {
    const perms = new Set(user.permisos ?? []);
    return (
      perms.has('CURSOS_GESTION') ||
      perms.has('CONTENIDO_GESTIONAR') ||
      (user.roles ?? []).includes('Admin_Kardex')
    );
  }

  async isCourseStaff(idUsuario: number, idCurso: number): Promise<boolean> {
    const staff = await this.usuarioCursoRepo.findOne({
      where: { idUsuario, idCurso },
    });
    return Boolean(staff);
  }

  async canManageCourse(
    user: AuthenticatedUser,
    idCurso: number,
  ): Promise<boolean> {
    if (this.hasAdminContentPermission(user)) {
      return true;
    }
    return this.isCourseStaff(user.idUsuario, idCurso);
  }

  async assertCanManageCourse(
    user: AuthenticatedUser,
    idCurso: number,
  ): Promise<Curso> {
    const curso = await this.cursoRepo.findOne({ where: { idCurso } });
    if (!curso) {
      throw new NotFoundException('Curso no encontrado.');
    }
    const allowed = await this.canManageCourse(user, idCurso);
    if (!allowed) {
      throw new ForbiddenException(
        'No tienes permisos para administrar este curso.',
      );
    }
    return curso;
  }

  async canAccessCourseContent(
    user: AuthenticatedUser,
    idCurso: number,
  ): Promise<{ allowed: boolean; motivo: string }> {
    if (await this.canManageCourse(user, idCurso)) {
      return { allowed: true, motivo: 'staff' };
    }

    const curso = await this.cursoRepo.findOne({ where: { idCurso } });
    if (!curso) {
      throw new NotFoundException('Curso no encontrado.');
    }

    if (normalizeStatus(curso.estado) !== 'publicado') {
      return { allowed: false, motivo: 'curso_no_publicado' };
    }

    const inscripcion = await this.inscripcionRepo.findOne({
      where: { idUsuario: user.idUsuario, idCurso },
    });

    if (inscripcion && normalizeStatus(inscripcion.estado) === 'aprobada') {
      return { allowed: true, motivo: 'inscrito' };
    }

    return {
      allowed: false,
      motivo: inscripcion ? `inscripcion_${normalizeStatus(inscripcion.estado)}` : 'no_inscrito',
    };
  }

  async assertCanAccessCourseContent(
    user: AuthenticatedUser,
    idCurso: number,
  ): Promise<void> {
    const result = await this.canAccessCourseContent(user, idCurso);
    if (!result.allowed) {
      throw new ForbiddenException(
        'Necesitas una inscripcion aprobada para acceder al contenido de este curso.',
      );
    }
  }
}
