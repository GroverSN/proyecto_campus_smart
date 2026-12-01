import { ConflictException, ForbiddenException } from '@nestjs/common';
import { AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { InscripcionesService } from './inscripciones.service';

describe('InscripcionesService', () => {
  let service: InscripcionesService;
  let accessService: any;
  let inscripcionRepo: any;
  let cursoRepo: any;

  const student: AuthenticatedUser = {
    idUsuario: 10,
    correo: 'est@campussmart.edu',
    usuario: 'est',
    nombres: 'Mateo',
    apellidoPaterno: 'Choque',
    apellidoMaterno: null,
    estado: 'activo',
    roles: ['Estudiante-Docente'],
    permisos: [],
    jti: 'jti-10',
  };

  beforeEach(() => {
    accessService = {
      isCourseStaff: jest.fn().mockResolvedValue(false),
    };
    inscripcionRepo = {
      findOne: jest.fn(),
      create: jest.fn((v) => v),
      save: jest.fn(async (v) => ({ idInscripcion: 1, ...v })),
    };
    cursoRepo = {
      findOne: jest.fn().mockResolvedValue({ idCurso: 1, estado: 'publicado' }),
    };

    service = new InscripcionesService(
      accessService,
      inscripcionRepo,
      cursoRepo,
    );
  });

  it('evita solicitudes duplicadas cuando ya existe una pendiente', async () => {
    inscripcionRepo.findOne.mockResolvedValue({
      idInscripcion: 1,
      estado: 'pendiente',
    });

    await expect(service.requestEnrollment(student, 1)).rejects.toThrow(
      ConflictException,
    );
  });

  it('permite re-solicitar si la inscripcion anterior fue cancelada', async () => {
    const existing = {
      idInscripcion: 7,
      idUsuario: 10,
      idCurso: 1,
      estado: 'cancelada',
      fechaSolicitud: new Date('2025-01-01'),
      fechaAprobacion: null,
    };
    inscripcionRepo.findOne
      .mockResolvedValueOnce(existing)
      .mockResolvedValueOnce({ ...existing, estado: 'pendiente' });

    const res = await service.requestEnrollment(student, 1);
    expect(res.estado).toBe('pendiente');
  });

  it('impide que un estudiante sin permisos apruebe una inscripcion', async () => {
    inscripcionRepo.findOne.mockResolvedValue({
      idInscripcion: 7,
      idUsuario: 11,
      idCurso: 1,
      estado: 'pendiente',
    });

    await expect(service.approve(student, 7)).rejects.toThrow(
      ForbiddenException,
    );
  });
});
