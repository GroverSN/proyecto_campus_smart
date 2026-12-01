import { UnauthorizedException, BadRequestException, ConflictException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let usuarioRepo: any;
  let resetTokenRepo: any;
  let tokenRevocadoRepo: any;
  let mailService: any;
  let jwtService: any;
  let dataSource: any;

  beforeEach(() => {
    usuarioRepo = {
      findOne: jest.fn(),
      findOneOrFail: jest.fn(),
      createQueryBuilder: jest.fn(),
    };
    resetTokenRepo = {
      findOne: jest.fn(),
    };
    tokenRevocadoRepo = {
      findOne: jest.fn(),
      create: jest.fn((v) => v),
      save: jest.fn(async (v) => v),
    };
    mailService = {
      sendPasswordResetEmail: jest.fn().mockResolvedValue(undefined),
    };
    jwtService = {
      signAsync: jest.fn().mockResolvedValue('signed.jwt.token'),
    } as unknown as JwtService;

    dataSource = {
      transaction: jest.fn(),
    };

    const configService = {
      get: jest.fn((key: string) => {
        if (key === 'passwordReset.expiresMinutes') return 30;
        return undefined;
      }),
    } as unknown as ConfigService;

    service = new AuthService(
      dataSource,
      jwtService,
      configService,
      mailService,
      usuarioRepo,
      resetTokenRepo,
      tokenRevocadoRepo,
    );
  });

  it('debe rechazar registro si el correo ya existe', async () => {
    usuarioRepo.findOne.mockResolvedValue({
      idUsuario: 1,
      correo: 'test@campussmart.edu',
      usuario: 'test',
      ci: '1234',
    });

    await expect(
      service.register({
        nombres: 'Ana',
        apellidoPaterno: 'Lopez',
        ci: '9999',
        correo: 'test@campussmart.edu',
        usuario: 'analopez',
        password: 'Password123!',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('debe validar credenciales en login y devolver token sin passwordHash', async () => {
    const hash = await bcrypt.hash('ClaveSegura123!', 4);
    const qb = {
      addSelect: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      getOne: jest.fn().mockResolvedValue({
        idUsuario: 10,
        correo: 'est@campussmart.edu',
        passwordHash: hash,
        estado: 'Activo',
      }),
    };
    usuarioRepo.createQueryBuilder.mockReturnValue(qb);
    usuarioRepo.findOneOrFail.mockResolvedValue({
      idUsuario: 10,
      nombres: 'Mateo',
      apellidoPaterno: 'Choque',
      apellidoMaterno: null,
      ci: '7001003',
      correo: 'est@campussmart.edu',
      usuario: 'mchoque',
      telefono: null,
      fotoPerfil: null,
      fechaNac: null,
      estado: 'Activo',
      usuarioRoles: [
        {
          rol: {
            nombre: 'Estudiante-Docente',
            estado: 'Activo',
            rolPermisos: [],
          },
        },
      ],
    });

    const result = await service.login({
      correo: 'est@campussmart.edu',
      password: 'ClaveSegura123!',
    });

    expect(result.accessToken).toBe('signed.jwt.token');
    expect((result.usuario as any).passwordHash).toBeUndefined();
    expect(result.usuario.roles).toEqual(['Estudiante-Docente']);
  });

  it('debe rechazar login de usuario suspendido', async () => {
    const hash = await bcrypt.hash('ClaveSegura123!', 4);
    const qb = {
      addSelect: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      getOne: jest.fn().mockResolvedValue({
        idUsuario: 10,
        correo: 'est@campussmart.edu',
        passwordHash: hash,
        estado: 'suspendido',
      }),
    };
    usuarioRepo.createQueryBuilder.mockReturnValue(qb);

    await expect(
      service.login({
        correo: 'est@campussmart.edu',
        password: 'ClaveSegura123!',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('forgotPassword no debe revelar si el correo no existe', async () => {
    const qb = {
      where: jest.fn().mockReturnThis(),
      getOne: jest.fn().mockResolvedValue(null),
    };
    usuarioRepo.createQueryBuilder.mockReturnValue(qb);

    const res = await service.forgotPassword({ correo: 'noexiste@umsa.bo' });
    expect(res.message).toContain('Si el correo electronico esta registrado');
    expect(mailService.sendPasswordResetEmail).not.toHaveBeenCalled();
  });

  it('forgotPassword debe guardar hash SHA-256 del token y no el token plano', async () => {
    const qb = {
      where: jest.fn().mockReturnThis(),
      getOne: jest.fn().mockResolvedValue({
        idUsuario: 5,
        nombres: 'Valeria',
        apellidoPaterno: 'Apaza',
        correo: 'docente@campussmart.edu',
        estado: 'activo',
      }),
    };
    usuarioRepo.createQueryBuilder.mockReturnValue(qb);

    let savedRecord: any;
    const mockRepo = {
      update: jest.fn().mockResolvedValue(undefined),
      create: jest.fn((v) => v),
      save: jest.fn(async (v) => {
        savedRecord = v;
        return v;
      }),
    };
    dataSource.transaction.mockImplementation(async (cb: any) =>
      cb({ getRepository: () => mockRepo }),
    );

    await service.forgotPassword({ correo: 'docente@campussmart.edu' });

    expect(mailService.sendPasswordResetEmail).toHaveBeenCalledTimes(1);
    const sentToken = mailService.sendPasswordResetEmail.mock.calls[0][0].token;
    expect(savedRecord.tokenHash).toBeDefined();
    expect(savedRecord.tokenHash).not.toBe(sentToken);
    expect(savedRecord.tokenHash).toHaveLength(64);
  });

  it('resetPassword debe rechazar token invalido o expirado', async () => {
    resetTokenRepo.findOne.mockResolvedValue(null);

    await expect(
      service.resetPassword({
        token: 'token_invalido_123456',
        nuevaContrasena: 'NuevaClave123!',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('logout debe registrar jti en token_revocado', async () => {
    tokenRevocadoRepo.findOne.mockResolvedValue(null);

    const res = await service.logout({
      idUsuario: 1,
      correo: 'a@b.com',
      usuario: 'ab',
      nombres: 'A',
      apellidoPaterno: 'B',
      apellidoMaterno: null,
      estado: 'activo',
      roles: [],
      permisos: [],
      jti: 'jti-123',
      exp: Math.floor(Date.now() / 1000) + 3600,
    });

    expect(res.message).toContain('Sesion cerrada');
    expect(tokenRevocadoRepo.save).toHaveBeenCalledWith(
      expect.objectContaining({ jti: 'jti-123', idUsuario: 1 }),
    );
  });
});
