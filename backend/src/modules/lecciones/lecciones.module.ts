import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ArchivoLeccion } from '../archivos-leccion/entities/archivo-leccion.entity';
import { CursosModule } from '../cursos/cursos.module';
import { Modulo } from '../modulos/entities/modulo.entity';
import { CursoSkillGenera } from '../skills/entities/curso-skill-genera.entity';
import { Leccion } from './entities/leccion.entity';
import { LeccionesController } from './lecciones.controller';
import { LeccionesService } from './lecciones.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Leccion,
      Modulo,
      ArchivoLeccion,
      CursoSkillGenera,
    ]),
    CursosModule,
  ],
  controllers: [LeccionesController],
  providers: [LeccionesService],
  exports: [LeccionesService],
})
export class LeccionesModule {}
