import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { ArchivosLeccionService } from './archivos-leccion.service';

describe('ArchivosLeccionService', () => {
  let service: ArchivosLeccionService;
  let accessService: any;
  let storageService: any;
  let archivoRepo: any;
  let leccionRepo: any;

  const docente: AuthenticatedUser = {
    idUsuario: 2,
    correo: 'docente@campussmart.edu',
    usuario: 'docente_demo',
    nombres: 'Valeria',
    apellidoPaterno: 'Apaza',
    apellidoMaterno: null,
    estado: 'activo',
    roles: ['Encargado_Contenido'],
    permisos: ['CONTENIDO_GESTIONAR'],
    jti: 'jti-2',
  };

  beforeEach(() => {
    accessService = {
      assertCanManageCourse: jest.fn().mockResolvedValue({ idCurso: 1 }),
      assertCanAccessCourseContent: jest.fn().mockResolvedValue(undefined),
    };
    storageService = {
      uploadPdf: jest.fn().mockResolvedValue({ path: 'cursos/1/lecciones/1/a.pdf' }),
      createSignedUrl: jest
        .fn()
        .mockResolvedValue({ signedUrl: 'https://signed.url/pdf', expiresIn: 120 }),
      deleteFile: jest.fn().mockResolvedValue(undefined),
    };
    archivoRepo = {
      findOne: jest.fn(),
      createQueryBuilder: jest.fn(() => ({
        select: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getRawOne: jest.fn().mockResolvedValue({ maxOrden: '0' }),
      })),
      create: jest.fn((v) => v),
      save: jest.fn(async (v) => ({ idArchivo: 99, ...v })),
    };
    leccionRepo = {
      findOne: jest.fn().mockResolvedValue({
        idLeccion: 1,
        modulo: { idCurso: 1 },
      }),
    };

    const configService = {
      get: jest.fn((key: string) =>
        key === 'supabase.maxPdfSizeMb' ? 15 : undefined,
      ),
    } as unknown as ConfigService;

    service = new ArchivosLeccionService(
      {} as any,
      configService,
      accessService,
      storageService,
      archivoRepo,
      leccionRepo,
    );
  });

  it('rechaza archivos que no tengan firma binaria %PDF-', async () => {
    const fakePdf = {
      originalname: 'virus.pdf',
      mimetype: 'application/pdf',
      size: 100,
      buffer: Buffer.from('MZ_NOT_A_PDF'),
    } as Express.Multer.File;

    await expect(
      service.upload(1, fakePdf, { titulo: 'Fake' }, docente),
    ).rejects.toThrow(BadRequestException);
    expect(storageService.uploadPdf).not.toHaveBeenCalled();
  });

  it('sube PDF valido a Supabase Storage y persiste metadatos', async () => {
    const validPdf = {
      originalname: 'Guia Semana 1.pdf',
      mimetype: 'application/pdf',
      size: 2048,
      buffer: Buffer.from('%PDF-1.7 contenido'),
    } as Express.Multer.File;

    const saved = await service.upload(
      1,
      validPdf,
      { titulo: 'Guia Semana 1' },
      docente,
    );

    expect(storageService.uploadPdf).toHaveBeenCalledTimes(1);
    expect(saved.tipo).toBe('application/pdf');
    expect(saved.tamano).toBe(2048);
  });

  it('impide descargar PDF a usuario sin inscripcion aprobada', async () => {
    archivoRepo.findOne.mockResolvedValue({
      idArchivo: 5,
      estado: 'activo',
      urlArchivo: 'cursos/1/lecciones/1/real.pdf',
      leccion: { modulo: { idCurso: 1 } },
    });
    accessService.assertCanAccessCourseContent.mockRejectedValue(
      new ForbiddenException('Sin inscripcion'),
    );

    await expect(service.getDownloadUrl(docente, 5)).rejects.toThrow(
      ForbiddenException,
    );
    expect(storageService.createSignedUrl).not.toHaveBeenCalled();
  });

  it('genera URL firmada temporal para usuario autorizado', async () => {
    archivoRepo.findOne.mockResolvedValue({
      idArchivo: 5,
      titulo: 'Guia Real',
      nombreOriginal: 'guia.pdf',
      nombreAlmacenado: 'uuid-guia.pdf',
      tipo: 'application/pdf',
      tamano: 4096,
      estado: 'activo',
      urlArchivo: 'cursos/1/lecciones/1/uuid-guia.pdf',
      leccion: { modulo: { idCurso: 1 } },
    });

    const res = await service.getDownloadUrl(docente, 5);
    expect(res.signedUrl).toBe('https://signed.url/pdf');
    expect(res.expiresIn).toBe(120);
  });
});
