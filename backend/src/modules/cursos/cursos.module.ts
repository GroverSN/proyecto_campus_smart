import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Inscripcion } from '../inscripciones/entities/inscripcion.entity';
import { Leccion } from '../lecciones/entities/leccion.entity';
import { CursoSkillGenera } from '../skills/entities/curso-skill-genera.entity';
import { CursoSkillPrerequisito } from '../skills/entities/curso-skill-prerequisito.entity';
import { Skill } from '../skills/entities/skill.entity';
import { Usuario } from '../usuarios/entities/usuario.entity';
import { CourseAccessService } from './course-access.service';
import { CursosController } from './cursos.controller';
import { CursosService } from './cursos.service';
import { Curso } from './entities/curso.entity';
import { UsuarioCurso } from './entities/usuario-curso.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Curso,
      UsuarioCurso,
      Usuario,
      Skill,
      CursoSkillPrerequisito,
      CursoSkillGenera,
      Leccion,
      Inscripcion,
    ]),
  ],
  controllers: [CursosController],
  providers: [CursosService, CourseAccessService],
  exports: [CursosService, CourseAccessService],
})
export class CursosModule {}
