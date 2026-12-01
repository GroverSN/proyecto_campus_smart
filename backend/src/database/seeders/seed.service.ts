import * as bcrypt from 'bcryptjs';
import { DataSource } from 'typeorm';
import { Usuario } from '../../modules/usuarios/entities/usuario.entity';
import { Rol } from '../../modules/roles/entities/rol.entity';
import { Permiso } from '../../modules/permisos/entities/permiso.entity';
import { UsuarioRol } from '../../modules/usuarios/entities/usuario-rol.entity';
import { RolPermiso } from '../../modules/roles/entities/rol-permiso.entity';
import { Skill } from '../../modules/skills/entities/skill.entity';
import { Curso } from '../../modules/cursos/entities/curso.entity';
import { UsuarioCurso } from '../../modules/cursos/entities/usuario-curso.entity';
import { Modulo } from '../../modules/modulos/entities/modulo.entity';
import { Leccion } from '../../modules/lecciones/entities/leccion.entity';
import { ArchivoLeccion } from '../../modules/archivos-leccion/entities/archivo-leccion.entity';
import { CursoSkillPrerequisito } from '../../modules/skills/entities/curso-skill-prerequisito.entity';
import { CursoSkillGenera } from '../../modules/skills/entities/curso-skill-genera.entity';

interface SeedOptions {
  adminPassword?: string;
  docentePassword?: string;
  estudiantePassword?: string;
}

export async function runSeeders(
  dataSource: DataSource,
  options: SeedOptions = {},
): Promise<void> {
  const adminPassword =
    options.adminPassword ??
    process.env.SEED_ADMIN_PASSWORD ??
    'AdminCampus2026!';
  const docentePassword =
    options.docentePassword ??
    process.env.SEED_DOCENTE_PASSWORD ??
    'DocenteCampus2026!';
  const estudiantePassword =
    options.estudiantePassword ??
    process.env.SEED_ESTUDIANTE_PASSWORD ??
    'EstudianteCampus2026!';

  await dataSource.transaction(async (manager) => {
    const rolRepo = manager.getRepository(Rol);
    const permisoRepo = manager.getRepository(Permiso);
    const rolPermisoRepo = manager.getRepository(RolPermiso);
    const usuarioRepo = manager.getRepository(Usuario);
    const usuarioRolRepo = manager.getRepository(UsuarioRol);
    const skillRepo = manager.getRepository(Skill);
    const cursoRepo = manager.getRepository(Curso);
    const usuarioCursoRepo = manager.getRepository(UsuarioCurso);
    const moduloRepo = manager.getRepository(Modulo);
    const leccionRepo = manager.getRepository(Leccion);
    const archivoRepo = manager.getRepository(ArchivoLeccion);
    const prereqRepo = manager.getRepository(CursoSkillPrerequisito);
    const generaRepo = manager.getRepository(CursoSkillGenera);

    const rolesSeed = [
      {
        nombre: 'Admin_Kardex',
        descripcion: 'Administracion de usuarios, roles y registros academicos',
        estado: 'Activo',
      },
      {
        nombre: 'Encargado_Contenido',
        descripcion: 'Gestion y publicacion de cursos, modulos y lecciones',
        estado: 'Activo',
      },
      {
        nombre: 'Estudiante-Docente',
        descripcion: 'Acceso a cursos, evaluaciones, progreso y comunidad',
        estado: 'Activo',
      },
      {
        nombre: 'Lider_Grupo',
        descripcion: 'Coordinacion de grupos de estudio y anuncios grupales',
        estado: 'Activo',
      },
    ];

    const rolesMap = new Map<string, Rol>();
    for (const item of rolesSeed) {
      let rol = await rolRepo.findOne({ where: { nombre: item.nombre } });
      if (!rol) {
        rol = await rolRepo.save(rolRepo.create(item));
      }
      rolesMap.set(item.nombre, rol);
    }

    const permisosSeed = [
      {
        codigo: 'USUARIO_GESTIONAR',
        descripcion: 'Registrar, modificar o suspender usuarios',
        modulo: 'usuarios',
        estado: 'Activo',
      },
      {
        codigo: 'ROL_GESTIONAR',
        descripcion: 'Crear, editar y asignar permisos a roles',
        modulo: 'seguridad',
        estado: 'Activo',
      },
      {
        codigo: 'PERMISO_GESTIONAR',
        descripcion: 'Administrar catalogo de permisos del sistema',
        modulo: 'seguridad',
        estado: 'Activo',
      },
      {
        codigo: 'CURSOS_GESTION',
        descripcion: 'Crear, modificar o eliminar cursos',
        modulo: 'cursos',
        estado: 'Activo',
      },
      {
        codigo: 'CONTENIDO_GESTIONAR',
        descripcion: 'Administrar modulos, lecciones y archivos',
        modulo: 'contenido',
        estado: 'Activo',
      },
      {
        codigo: 'SKILL_GESTIONAR',
        descripcion: 'Crear, editar y gestionar skills academicas',
        modulo: 'skills',
        estado: 'Activo',
      },
      {
        codigo: 'INSCRIPCION_GESTIONAR',
        descripcion: 'Consultar, aprobar y rechazar solicitudes de inscripcion',
        modulo: 'inscripciones',
        estado: 'Activo',
      },
      {
        codigo: 'ANUNCIO_OFICIAL_GESTION',
        descripcion: 'Publicar, modificar o eliminar comunicados oficiales',
        modulo: 'comunicacion',
        estado: 'Activo',
      },
      {
        codigo: 'GRUPO_ANUNCIO_CREAR',
        descripcion: 'Publicar anuncios en grupos de estudio',
        modulo: 'grupos',
        estado: 'Activo',
      },
    ];

    const permisosMap = new Map<string, Permiso>();
    for (const item of permisosSeed) {
      let permiso = await permisoRepo.findOne({ where: { codigo: item.codigo } });
      if (!permiso) {
        permiso = await permisoRepo.save(permisoRepo.create(item));
      }
      permisosMap.set(item.codigo, permiso);
    }

    const assignPermissions = async (roleName: string, codes: string[]) => {
      const rol = rolesMap.get(roleName);
      if (!rol) return;
      for (const code of codes) {
        const permiso = permisosMap.get(code);
        if (!permiso) continue;
        const exists = await rolPermisoRepo.findOne({
          where: { idRol: rol.idRol, idPermiso: permiso.idPermiso },
        });
        if (!exists) {
          await rolPermisoRepo.save(
            rolPermisoRepo.create({
              idRol: rol.idRol,
              idPermiso: permiso.idPermiso,
            }),
          );
        }
      }
    };

    await assignPermissions(
      'Admin_Kardex',
      Array.from(permisosMap.keys()),
    );
    await assignPermissions('Encargado_Contenido', [
      'CURSOS_GESTION',
      'CONTENIDO_GESTIONAR',
      'SKILL_GESTIONAR',
      'INSCRIPCION_GESTIONAR',
    ]);
    await assignPermissions('Lider_Grupo', ['GRUPO_ANUNCIO_CREAR']);

    const usersSeed = [
      {
        nombres: 'Carlos',
        apellidoPaterno: 'Mamani',
        apellidoMaterno: 'Quispe',
        ci: '7001001',
        correo: 'admin@campussmart.edu',
        usuario: 'admin_demo',
        password: adminPassword,
        estado: 'Activo',
        rol: 'Admin_Kardex',
      },
      {
        nombres: 'Valeria',
        apellidoPaterno: 'Apaza',
        apellidoMaterno: 'Condori',
        ci: '7001002',
        correo: 'docente@campussmart.edu',
        usuario: 'docente_demo',
        password: docentePassword,
        estado: 'Activo',
        rol: 'Encargado_Contenido',
      },
      {
        nombres: 'Mateo',
        apellidoPaterno: 'Choque',
        apellidoMaterno: 'Flores',
        ci: '7001003',
        correo: 'estudiante@campussmart.edu',
        usuario: 'estudiante_demo',
        password: estudiantePassword,
        estado: 'Activo',
        rol: 'Estudiante-Docente',
      },
    ];

    const usersMap = new Map<string, Usuario>();
    for (const u of usersSeed) {
      let existing = await usuarioRepo
        .createQueryBuilder('u')
        .addSelect('u.passwordHash')
        .where('u.correo = :correo', { correo: u.correo })
        .getOne();

      if (!existing) {
        const passwordHash = await bcrypt.hash(u.password, 10);
        existing = await usuarioRepo.save(
          usuarioRepo.create({
            nombres: u.nombres,
            apellidoPaterno: u.apellidoPaterno,
            apellidoMaterno: u.apellidoMaterno,
            ci: u.ci,
            correo: u.correo,
            usuario: u.usuario,
            passwordHash,
            estado: u.estado,
          }),
        );
      } else if (existing.passwordHash.includes('REEMPLAZAR_CON_HASH_REAL')) {
        const passwordHash = await bcrypt.hash(u.password, 10);
        await usuarioRepo.update(
          { idUsuario: existing.idUsuario },
          { passwordHash },
        );
      }

      usersMap.set(u.correo, existing);

      const rol = rolesMap.get(u.rol);
      if (rol) {
        const hasRol = await usuarioRolRepo.findOne({
          where: { idUsuario: existing.idUsuario, idRol: rol.idRol },
        });
        if (!hasRol) {
          await usuarioRolRepo.save(
            usuarioRolRepo.create({
              idUsuario: existing.idUsuario,
              idRol: rol.idRol,
              fecha: new Date(),
            }),
          );
        }
      }
    }

    const skillsSeed = [
      {
        nombre: 'Logica de Programacion',
        categoria: 'Programacion',
        estado: 'Activo',
        descripcion: 'Resolucion de problemas y algoritmos base',
      },
      {
        nombre: 'Modelado de Bases de Datos',
        categoria: 'Bases de Datos',
        estado: 'Activo',
        descripcion: 'Diseno relacional y consultas estructuradas',
      },
    ];

    const skillsMap = new Map<string, Skill>();
    for (const s of skillsSeed) {
      let skill = await skillRepo.findOne({ where: { nombre: s.nombre } });
      if (!skill) {
        skill = await skillRepo.save(skillRepo.create(s));
      }
      skillsMap.set(s.nombre, skill);
    }

    let curso = await cursoRepo.findOne({
      where: { titulo: 'Introduccion al Desarrollo Backend' },
    });
    if (!curso) {
      curso = await cursoRepo.save(
        cursoRepo.create({
          titulo: 'Introduccion al Desarrollo Backend',
          descripcion:
            'Curso base para gestionar modulos, lecciones y material en PDF',
          objetivo: 'Comprender la estructura de cursos y recursos academicos',
          semestreRecomendado: 4,
          estado: 'publicado',
          fechaPublicacion: new Date(),
          fechaModificacion: new Date(),
        }),
      );
    }

    const docente = usersMap.get('docente@campussmart.edu');
    if (docente) {
      const existsCreator = await usuarioCursoRepo.findOne({
        where: { idUsuario: docente.idUsuario, idCurso: curso.idCurso },
      });
      if (!existsCreator) {
        await usuarioCursoRepo.save(
          usuarioCursoRepo.create({
            idUsuario: docente.idUsuario,
            idCurso: curso.idCurso,
            rol: 'creador',
          }),
        );
      }
    }

    let modulo = await moduloRepo.findOne({
      where: { idCurso: curso.idCurso, orden: 1 },
    });
    if (!modulo) {
      modulo = await moduloRepo.save(
        moduloRepo.create({
          titulo: 'Modulo 1: Fundamentos',
          descripcion: 'Primer modulo introductorio del curso',
          orden: 1,
          idCurso: curso.idCurso,
        }),
      );
    }

    let leccion = await leccionRepo.findOne({
      where: { idModulo: modulo.idModulo, orden: 1 },
    });
    if (!leccion) {
      leccion = await leccionRepo.save(
        leccionRepo.create({
          titulo: 'Leccion 1: Arquitectura y APIs',
          descripcion:
            'Conceptos base de servicios REST y organizacion del backend',
          orden: 1,
          introduccion: 'Bienvenida a la primera leccion del modulo.',
          idModulo: modulo.idModulo,
        }),
      );
    }

    const existingArchivo = await archivoRepo.findOne({
      where: { idLeccion: leccion.idLeccion, orden: 1 },
    });
    if (!existingArchivo) {
      await archivoRepo.save(
        archivoRepo.create({
          titulo: 'Guia PDF Leccion 1',
          descripcion: 'Documento de apoyo de la leccion 1',
          nombreOriginal: 'guia-leccion-1.pdf',
          nombreAlmacenado: 'seed-guia-leccion-1.pdf',
          urlArchivo: 'seed/cursos/1/lecciones/1/guia-leccion-1.pdf',
          tipo: 'application/pdf',
          tamano: 102400,
          orden: 1,
          estado: 'activo',
          fecha: new Date(),
          idLeccion: leccion.idLeccion,
        }),
      );
    }

    const prereqSkill = skillsMap.get('Logica de Programacion');
    if (prereqSkill) {
      const existsPrereq = await prereqRepo.findOne({
        where: { idCurso: curso.idCurso, idSkill: prereqSkill.idSkill },
      });
      if (!existsPrereq) {
        await prereqRepo.save(
          prereqRepo.create({
            idCurso: curso.idCurso,
            idSkill: prereqSkill.idSkill,
          }),
        );
      }
    }

    const genSkill = skillsMap.get('Modelado de Bases de Datos');
    if (genSkill) {
      const existsGen = await generaRepo.findOne({
        where: {
          idCurso: curso.idCurso,
          idSkill: genSkill.idSkill,
          idLeccion: leccion.idLeccion,
        },
      });
      if (!existsGen) {
        await generaRepo.save(
          generaRepo.create({
            idCurso: curso.idCurso,
            idSkill: genSkill.idSkill,
            idLeccion: leccion.idLeccion,
          }),
        );
      }
    }
  });
}
