import { ForbiddenException } from '@nestjs/common';
import { AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { CourseAccessService } from './course-access.service';

describe('CourseAccessService', () => {
  let service: CourseAccessService;
  let cursoRepo: any;
  let usuarioCursoRepo: any;
  let inscripcionRepo: any;

  const studentUser: AuthenticatedUser = {
    idUsuario: 3,
    correo: 'estudiante@campussmart.edu',
    usuario: 'estudiante_demo',
    nombres: 'Mateo',
    apellidoPaterno: 'Choque',
    apellidoMaterno: null,
    estado: 'activo',
    roles: ['Estudiante-Docente'],
    permisos: [],
    jti: 'jti-3',
  };

  beforeEach(() => {
    cursoRepo = { findOne: jest.fn() };
    usuarioCursoRepo = { findOne: jest.fn() };
    inscripcionRepo = { findOne: jest.fn() };
    service = new CourseAccessService(
      cursoRepo,
      usuarioCursoRepo,
      inscripcionRepo,
    );
  });

  it('niega acceso si el estudiante no tiene inscripcion', async () => {
    usuarioCursoRepo.findOne.mockResolvedValue(null);
    cursoRepo.findOne.mockResolvedValue({ idCurso: 1, estado: 'publicado' });
    inscripcionRepo.findOne.mockResolvedValue(null);

    await expect(
      service.assertCanAccessCourseContent(studentUser, 1),
    ).rejects.toThrow(ForbiddenException);
  });

  it('niega acceso si la inscripcion esta pendiente', async () => {
    usuarioCursoRepo.findOne.mockResolvedValue(null);
    cursoRepo.findOne.mockResolvedValue({ idCurso: 1, estado: 'publicado' });
    inscripcionRepo.findOne.mockResolvedValue({ estado: 'pendiente' });

    const res = await service.canAccessCourseContent(studentUser, 1);
    expect(res.allowed).toBe(false);
    expect(res.motivo).toBe('inscripcion_pendiente');
  });

  it('permite acceso si la inscripcion esta aprobada', async () => {
    usuarioCursoRepo.findOne.mockResolvedValue(null);
    cursoRepo.findOne.mockResolvedValue({ idCurso: 1, estado: 'publicado' });
    inscripcionRepo.findOne.mockResolvedValue({ estado: 'aprobada' });

    const res = await service.canAccessCourseContent(studentUser, 1);
    expect(res.allowed).toBe(true);
    expect(res.motivo).toBe('inscrito');
  });

  it('permite acceso al creador o colaborador del curso', async () => {
    usuarioCursoRepo.findOne.mockResolvedValue({
      idUsuario: 3,
      idCurso: 1,
      rol: 'colaborador',
    });

    const res = await service.canAccessCourseContent(studentUser, 1);
    expect(res.allowed).toBe(true);
    expect(res.motivo).toBe('staff');
  });
});
