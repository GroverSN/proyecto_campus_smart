import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CursosModule } from '../cursos/cursos.module';
import { Leccion } from '../lecciones/entities/leccion.entity';
import { Modulo } from './entities/modulo.entity';
import { ModulosController } from './modulos.controller';
import { ModulosService } from './modulos.service';

@Module({
  imports: [TypeOrmModule.forFeature([Modulo, Leccion]), CursosModule],
  controllers: [ModulosController],
  providers: [ModulosService],
  exports: [ModulosService],
})
export class ModulosModule {}
