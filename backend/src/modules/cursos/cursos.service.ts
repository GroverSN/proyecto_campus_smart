import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { AuthenticatedUser } from '../../../common/decorators/current-user.decorator';
import { normalizeStatus } from '../../../common/utils/status.util';
import { Inscripcion } from '../../inscripciones/entities/inscripcion.entity';
import { Leccion } from '../../lecciones/entities/leccion.entity';
import { CursoSkillGenera } from '../../skills/entities/curso-skill-genera.entity';
import { CursoSkillPrerequisito } from '../../skills/entities/curso-skill-prerequisito.entity';
import { Skill } from '../../skills/entities/skill.entity';
import { Usuario } from '../../usuarios/entities/usuario.entity';
import { CourseAccessService } from './course-access.service';
import {
  AddCursoSkillGeneraDto,
  AssignColaboradorDto,
  CreateCursoDto,
  SetCursoPrerequisitosDto,
  UpdateCursoDto,
  UpdateEstadoCursoDto,
} from './dto/curso.dto';
import { Curso } from './entities/curso.entity';
import { UsuarioCurso } from './entities/usuario-curso.entity';

@Injectable()
export class CursosService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly accessService: CourseAccessService,
    @InjectRepository(Curso)
    private readonly cursoRepo: Repository<Curso>,
    @InjectRepository(UsuarioCurso)
    private readonly usuarioCursoRepo: Repository<UsuarioCurso>,
    @InjectRepository(Usuario)
    private readonly usuarioRepo: Repository<Usuario>,
    @InjectRepository(Skill)
    private readonly skillRepo: Repository<Skill>,
    @InjectRepository(CursoSkillPrerequisito)
    private readonly prereqRepo: Repository<CursoSkillPrerequisito>,
    @InjectRepository(CursoSkillGenera)
    private readonly generaRepo: Repository<CursoSkillGenera>,
    @InjectRepository(Leccion)
    private readonly leccionRepo: Repository<Leccion>,
    @InjectRepository(Inscripcion)
    private readonly inscripcionRepo: Repository<Inscripcion>,
  ) {}

  async findAll(
    user: AuthenticatedUser,
    params: {
      q?: string;
      estado?: string;
      semestre?: number;
      idSkill?: number;
      page?: number;
      limit?: number;
    },
  ) {
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(50, Math.max(1, params.limit ?? 20));
    const isAdminOrManager = this.accessService.hasAdminContentPermission(user);

    const qb = this.cursoRepo
      .createQueryBuilder('c')
      .leftJoinAndSelect('c.usuarioCursos', 'uc')
      .leftJoinAndSelect('uc.usuario', 'u')
      .leftJoinAndSelect('c.skillsPrerequisito', 'csp')
      .leftJoinAndSelect('csp.skill', 'sp')
      .orderBy('c.idCurso', 'DESC');

    if (!isAdminOrManager) {
      if (params.estado && normalizeStatus(params.estado) !== 'publicado') {
        qb.andWhere('uc.idUsuario = :actorId', { actorId: user.idUsuario });
      } else {
        qb.andWhere(
          '(LOWER(c.estado) = :publicado OR EXISTS (SELECT 1 FROM usuario_curso uc_self WHERE uc_self.id_curso = c.id_curso AND uc_self.id_usuario = :actorId))',
          { publicado: 'publicado', actorId: user.idUsuario },
        );
      }
    }

    if (params.estado?.trim()) {
      qb.andWhere('LOWER(c.estado) = :estado', {
        estado: normalizeStatus(params.estado),
      });
    }

    if (params.q?.trim()) {
      const search = `%${params.q.trim().toLowerCase()}%`;
      qb.andWhere(
        '(LOWER(c.titulo) LIKE :search OR LOWER(COALESCE(c.descripcion, \'\')) LIKE :search OR LOWER(COALESCE(c.objetivo, \'\')) LIKE :search)',
        { search },
      );
    }

    if (params.semestre) {
      qb.andWhere('c.semestreRecomendado = :semestre', {
        semestre: params.semestre,
      });
    }

    if (params.idSkill) {
      qb.andWhere(
        '(EXISTS (SELECT 1 FROM curso_skill_prerequisito p WHERE p.id_curso = c.id_curso AND p.id_skill = :idSkill) OR EXISTS (SELECT 1 FROM curso_skill_genera g WHERE g.id_curso = c.id_curso AND g.id_skill = :idSkill))',
        { idSkill: params.idSkill },
      );
    }

    const [cursos, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    const inscripciones = await this.inscripcionRepo.find({
      where: { idUsuario: user.idUsuario },
    });
    const inscripcionMap = new Map(inscripciones.map((i) => [i.idCurso, i]));

    return {
      items: cursos.map((c) => {
        const insc = inscripcionMap.get(c.idCurso);
        return this.serializeCursoSummary(c, insc ?? null);
      }),
      total,
      page,
      limit,
    };
  }

  async findOne(user: AuthenticatedUser, idCurso: number) {
    const curso = await this.cursoRepo.findOne({
      where: { idCurso },
      relations: [
        'usuarioCursos',
        'usuarioCursos.usuario',
        'skillsPrerequisito',
        'skillsPrerequisito.skill',
        'skillsGenera',
        'skillsGenera.skill',
        'skillsGenera.leccion',
      ],
    });
    if (!curso) {
      throw new NotFoundException('Curso no encontrado.');
    }

    const canManage = await this.accessService.canManageCourse(user, idCurso);
    if (normalizeStatus(curso.estado) !== 'publicado' && !canManage) {
      throw new NotFoundException('Curso no disponible.');
    }

    const inscripcion = await this.inscripcionRepo.findOne({
      where: { idUsuario: user.idUsuario, idCurso },
    });
    const access = await this.accessService.canAccessCourseContent(user, idCurso);

    return {
      ...this.serializeCursoSummary(curso, inscripcion ?? null),
      puedeAdministrar: canManage,
      tieneAccesoContenido: access.allowed,
      skillsGenera: (curso.skillsGenera ?? []).map((csg) => ({
        idSkill: csg.idSkill,
        nombre: csg.skill?.nombre ?? '',
        categoria: csg.skill?.categoria ?? null,
        idLeccion: csg.idLeccion,
        tituloLeccion: csg.leccion?.titulo ?? '',
      })),
    };
  }

  async getEstructura(user: AuthenticatedUser, idCurso: number) {
    const curso = await this.cursoRepo.findOne({
      where: { idCurso },
      relations: [
        'modulos',
        'modulos.lecciones',
        'modulos.lecciones.archivos',
        'modulos.lecciones.skillsGenera',
        'modulos.lecciones.skillsGenera.skill',
      ],
    });

    if (!curso) {
      throw new NotFoundException('Curso no encontrado.');
    }

    const canManage = await this.accessService.canManageCourse(user, idCurso);
    if (normalizeStatus(curso.estado) !== 'publicado' && !canManage) {
      throw new NotFoundException('Curso no disponible.');
    }

    const access = await this.accessService.canAccessCourseContent(user, idCurso);

    const modulosOrdenados = [...(curso.modulos ?? [])]
      .sort((a, b) => a.orden - b.orden)
      .map((mod) => ({
        idModulo: mod.idModulo,
        titulo: mod.titulo,
        descripcion: mod.descripcion,
        orden: mod.orden,
        idCurso: mod.idCurso,
        lecciones: [...(mod.lecciones ?? [])]
          .sort((a, b) => a.orden - b.orden)
          .map((lec) => ({
            idLeccion: lec.idLeccion,
            titulo: lec.titulo,
            descripcion: lec.descripcion,
            orden: lec.orden,
            idModulo: lec.idModulo,
            introduccion: access.allowed ? lec.introduccion : null,
            bloqueada: !access.allowed,
            cantidadArchivos: (lec.archivos ?? []).filter(
              (a) => normalizeStatus(a.estado) === 'activo',
            ).length,
            archivos: access.allowed
              ? [...(lec.archivos ?? [])]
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
                    fecha: a.fecha,
                  }))
              : [],
            skillsGenera: (lec.skillsGenera ?? []).map((sg) => ({
              idSkill: sg.idSkill,
              nombre: sg.skill?.nombre ?? '',
            })),
          })),
      }));

    return {
      idCurso: curso.idCurso,
      titulo: curso.titulo,
      estado: curso.estado,
      tieneAccesoContenido: access.allowed,
      motivoAcceso: access.motivo,
      puedeAdministrar: canManage,
      modulos: modulosOrdenados,
    };
  }

  async create(dto: CreateCursoDto, actor: AuthenticatedUser) {
    const estado = dto.estado ?? 'borrador';
    const createdId = await this.dataSource.transaction(async (manager) => {
      const cursoRepo = manager.getRepository(Curso);
      const ucRepo = manager.getRepository(UsuarioCurso);

      const saved = await cursoRepo.save(
        cursoRepo.create({
          titulo: dto.titulo.trim(),
          descripcion: dto.descripcion?.trim() || null,
          objetivo: dto.objetivo?.trim() || null,
          imagenPortada: dto.imagenPortada?.trim() || null,
          semestreRecomendado: dto.semestreRecomendado ?? null,
          estado,
          fechaPublicacion: estado === 'publicado' ? new Date() : null,
          fechaModificacion: new Date(),
        }),
      );

      await ucRepo.save(
        ucRepo.create({
          idUsuario: actor.idUsuario,
          idCurso: saved.idCurso,
          rol: 'creador',
        }),
      );

      return saved.idCurso;
    });

    return this.findOne(actor, createdId);
  }

  async update(
    idCurso: number,
    dto: UpdateCursoDto,
    actor: AuthenticatedUser,
  ) {
    const curso = await this.accessService.assertCanManageCourse(actor, idCurso);

    if (dto.titulo !== undefined) curso.titulo = dto.titulo.trim();
    if (dto.descripcion !== undefined)
      curso.descripcion = dto.descripcion?.trim() || null;
    if (dto.objetivo !== undefined)
      curso.objetivo = dto.objetivo?.trim() || null;
    if (dto.imagenPortada !== undefined)
      curso.imagenPortada = dto.imagenPortada?.trim() || null;
    if (dto.semestreRecomendado !== undefined)
      curso.semestreRecomendado = dto.semestreRecomendado ?? null;

    curso.fechaModificacion = new Date();
    await this.cursoRepo.save(curso);
    return this.findOne(actor, idCurso);
  }

  async updateEstado(
    idCurso: number,
    dto: UpdateEstadoCursoDto,
    actor: AuthenticatedUser,
  ) {
    const curso = await this.accessService.assertCanManageCourse(actor, idCurso);
    curso.estado = dto.estado;
    curso.fechaModificacion = new Date();
    if (dto.estado === 'publicado' && !curso.fechaPublicacion) {
      curso.fechaPublicacion = new Date();
    }
    await this.cursoRepo.save(curso);
    return this.findOne(actor, idCurso);
  }

  async assignColaborador(
    idCurso: number,
    dto: AssignColaboradorDto,
    actor: AuthenticatedUser,
  ) {
    await this.accessService.assertCanManageCourse(actor, idCurso);
    const targetUser = await this.usuarioRepo.findOne({
      where: { idUsuario: dto.idUsuario },
    });
    if (!targetUser) {
      throw new NotFoundException('Usuario no encontrado.');
    }

    const existing = await this.usuarioCursoRepo.findOne({
      where: { idUsuario: dto.idUsuario, idCurso },
    });
    if (existing) {
      existing.rol = dto.rol;
      await this.usuarioCursoRepo.save(existing);
    } else {
      await this.usuarioCursoRepo.save(
        this.usuarioCursoRepo.create({
          idUsuario: dto.idUsuario,
          idCurso,
          rol: dto.rol,
        }),
      );
    }

    return this.findOne(actor, idCurso);
  }

  async removeColaborador(
    idCurso: number,
    idUsuario: number,
    actor: AuthenticatedUser,
  ) {
    await this.accessService.assertCanManageCourse(actor, idCurso);
    const existing = await this.usuarioCursoRepo.findOne({
      where: { idCurso, idUsuario },
    });
    if (!existing) {
      throw new NotFoundException('Responsable no encontrado en el curso.');
    }
    const creatorsCount = await this.usuarioCursoRepo.count({
      where: { idCurso, rol: 'creador' },
    });
    if (existing.rol === 'creador' && creatorsCount <= 1) {
      throw new BadRequestException(
        'El curso debe conservar al menos un creador.',
      );
    }
    await this.usuarioCursoRepo.delete({ idCurso, idUsuario });
    return { message: 'Colaborador removido del curso.' };
  }

  async setPrerequisitos(
    idCurso: number,
    dto: SetCursoPrerequisitosDto,
    actor: AuthenticatedUser,
  ) {
    await this.accessService.assertCanManageCourse(actor, idCurso);
    const uniqueIds = Array.from(new Set(dto.skillsIds));
    const skills =
      uniqueIds.length > 0
        ? await this.skillRepo.findBy({ idSkill: In(uniqueIds) })
        : [];
    if (skills.length !== uniqueIds.length) {
      throw new BadRequestException('Una o mas skills indicadas no existen.');
    }

    await this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(CursoSkillPrerequisito);
      await repo.delete({ idCurso });
      for (const skill of skills) {
        await repo.save(repo.create({ idCurso, idSkill: skill.idSkill }));
      }
    });

    return this.findOne(actor, idCurso);
  }

  async addSkillGenera(
    idCurso: number,
    dto: AddCursoSkillGeneraDto,
    actor: AuthenticatedUser,
  ) {
    await this.accessService.assertCanManageCourse(actor, idCurso);
    const skill = await this.skillRepo.findOne({
      where: { idSkill: dto.idSkill },
    });
    if (!skill) {
      throw new NotFoundException('Skill no encontrada.');
    }

    const leccion = await this.leccionRepo.findOne({
      where: { idLeccion: dto.idLeccion },
      relations: ['modulo'],
    });
    if (!leccion || leccion.modulo.idCurso !== idCurso) {
      throw new BadRequestException(
        'La leccion indicada no pertenece a este curso.',
      );
    }

    const exists = await this.generaRepo.findOne({
      where: {
        idCurso,
        idSkill: dto.idSkill,
        idLeccion: dto.idLeccion,
      },
    });
    if (exists) {
      throw new ConflictException(
        'Esta skill ya esta asociada a la leccion en este curso.',
      );
    }

    await this.generaRepo.save(
      this.generaRepo.create({
        idCurso,
        idSkill: dto.idSkill,
        idLeccion: dto.idLeccion,
      }),
    );

    return this.findOne(actor, idCurso);
  }

  async removeSkillGenera(
    idCurso: number,
    idSkill: number,
    idLeccion: number,
    actor: AuthenticatedUser,
  ) {
    await this.accessService.assertCanManageCourse(actor, idCurso);
    await this.generaRepo.delete({ idCurso, idSkill, idLeccion });
    return this.findOne(actor, idCurso);
  }

  private serializeCursoSummary(
    curso: Curso,
    miInscripcion: Inscripcion | null,
  ) {
    return {
      idCurso: curso.idCurso,
      titulo: curso.titulo,
      descripcion: curso.descripcion,
      objetivo: curso.objetivo,
      imagenPortada: curso.imagenPortada,
      semestreRecomendado: curso.semestreRecomendado,
      estado: curso.estado,
      fechaPublicacion: curso.fechaPublicacion,
      fechaModificacion: curso.fechaModificacion,
      responsables: (curso.usuarioCursos ?? []).map((uc) => ({
        idUsuario: uc.idUsuario,
        rol: uc.rol,
        nombres: uc.usuario?.nombres ?? '',
        apellidoPaterno: uc.usuario?.apellidoPaterno ?? '',
        correo: uc.usuario?.correo ?? '',
      })),
      skillsPrerequisito: (curso.skillsPrerequisito ?? [])
        .map((csp) => csp.skill)
        .filter(Boolean)
        .map((s) => ({
          idSkill: s.idSkill,
          nombre: s.nombre,
          categoria: s.categoria,
        })),
      miInscripcion: miInscripcion
        ? {
            idInscripcion: miInscripcion.idInscripcion,
            estado: miInscripcion.estado,
            fechaSolicitud: miInscripcion.fechaSolicitud,
            fechaAprobacion: miInscripcion.fechaAprobacion,
          }
        : null,
    };
  }
}
