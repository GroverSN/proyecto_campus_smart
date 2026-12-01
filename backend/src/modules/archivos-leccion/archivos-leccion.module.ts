import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CursosModule } from '../cursos/cursos.module';
import { Leccion } from '../lecciones/entities/leccion.entity';
import { ArchivosLeccionController } from './archivos-leccion.controller';
import { ArchivosLeccionService } from './archivos-leccion.service';
import { ArchivoLeccion } from './entities/archivo-leccion.entity';
import { SupabaseStorageService } from './supabase-storage.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([ArchivoLeccion, Leccion]),
    CursosModule,
  ],
  controllers: [ArchivosLeccionController],
  providers: [ArchivosLeccionService, SupabaseStorageService],
  exports: [ArchivosLeccionService, SupabaseStorageService],
})
export class ArchivosLeccionModule {}
