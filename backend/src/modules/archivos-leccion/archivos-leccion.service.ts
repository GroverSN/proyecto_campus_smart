import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  PayloadTooLargeException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { DataSource, Repository } from 'typeorm';
import { AuthenticatedUser } from '../../../common/decorators/current-user.decorator';
import { normalizeStatus } from '../../../common/utils/status.util';
import { CourseAccessService } from '../cursos/course-access.service';
import { Leccion } from '../lecciones/entities/leccion.entity';
import {
  UpdateArchivoLeccionDto,
  UploadArchivoLeccionDto,
} from './dto/archivo-leccion.dto';
import { ArchivoLeccion } from './entities/archivo-leccion.entity';
import { SupabaseStorageService } from './supabase-storage.service';

@Injectable()
export class ArchivosLeccionService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly configService: ConfigService,
    private readonly accessService: CourseAccessService,
    private readonly storageService: SupabaseStorageService,
    @InjectRepository(ArchivoLeccion)
    private readonly archivoRepo: Repository<ArchivoLeccion>,
    @InjectRepository(Leccion)
    private readonly leccionRepo: Repository<Leccion>,
  ) {}

  async findByLeccion(user: AuthenticatedUser, idLeccion: number) {
    const leccion = await this.leccionRepo.findOne({
      where: { idLeccion },
      relations: ['modulo'],
    });
    if (!leccion) {
      throw new NotFoundException('Leccion no encontrada.');
    }

    await this.accessService.assertCanAccessCourseContent(
      user,
      leccion.modulo.idCurso,
    );

    const archivos = await this.archivoRepo.find({
      where: { idLeccion },
      order: { orden: 'ASC' },
    });

    return archivos
      .filter((a) => normalizeStatus(a.estado) === 'activo')
      .map((a) => this.serializeArchivo(a));
  }

  async findOne(user: AuthenticatedUser, idArchivo: number) {
    const archivo = await this.archivoRepo.findOne({
      where: { idArchivo },
      relations: ['leccion', 'leccion.modulo'],
    });
    if (!archivo) {
      throw new NotFoundException('Archivo no encontrado.');
    }

    await this.accessService.assertCanAccessCourseContent(
      user,
      archivo.leccion.modulo.idCurso,
    );

    return this.serializeArchivo(archivo);
  }

  async upload(
    idLeccion: number,
    file: Express.Multer.File | undefined,
    dto: UploadArchivoLeccionDto,
    actor: AuthenticatedUser,
  ) {
    if (!file) {
      throw new BadRequestException('Debes adjuntar un archivo PDF.');
    }

    const leccion = await this.leccionRepo.findOne({
      where: { idLeccion },
      relations: ['modulo'],
    });
    if (!leccion) {
      throw new NotFoundException('Leccion no encontrada.');
    }

    await this.accessService.assertCanManageCourse(
      actor,
      leccion.modulo.idCurso,
    );

    const maxMb =
      this.configService.get<number>('supabase.maxPdfSizeMb') ?? 15;
    const maxBytes = maxMb * 1024 * 1024;
    if (file.size > maxBytes) {
      throw new PayloadTooLargeException(
        `El archivo excede el tamano maximo permitido de ${maxMb} MB.`,
      );
    }

    if (file.mimetype !== 'application/pdf') {
      throw new BadRequestException('Solo se permiten archivos con tipo application/pdf.');
    }

    const magicHeader = file.buffer.subarray(0, 5).toString('ascii');
    if (magicHeader !== '%PDF-') {
      throw new BadRequestException(
        'El contenido del archivo no corresponde a un PDF valido.',
      );
    }

    let orden = dto.orden;
    if (!orden) {
      const maxRes = await this.archivoRepo
        .createQueryBuilder('a')
        .select('COALESCE(MAX(a.orden), 0)', 'maxOrden')
        .where('a.idLeccion = :idLeccion', { idLeccion })
        .getRawOne<{ maxOrden: string }>();
      orden = Number(maxRes?.maxOrden ?? 0) + 1;
    } else {
      const collision = await this.archivoRepo.findOne({
        where: { idLeccion, orden },
      });
      if (collision) {
        throw new ConflictException(
          `Ya existe un archivo en la posicion ${orden} para esta leccion.`,
        );
      }
    }

    const sanitizedOriginal = this.sanitizeFilename(file.originalname || 'documento.pdf');
    const uniqueFileName = `${randomUUID()}-${sanitizedOriginal}`;
    const objectPath = `cursos/${leccion.modulo.idCurso}/lecciones/${idLeccion}/${uniqueFileName}`;

    await this.storageService.uploadPdf({
      objectPath,
      buffer: file.buffer,
      contentType: 'application/pdf',
    });

    try {
      const saved = await this.archivoRepo.save(
        this.archivoRepo.create({
          titulo: dto.titulo.trim(),
          descripcion: dto.descripcion?.trim() || null,
          nombreOriginal: file.originalname || sanitizedOriginal,
          nombreAlmacenado: uniqueFileName,
          urlArchivo: objectPath,
          tipo: 'application/pdf',
          tamano: file.size,
          orden,
          estado: 'activo',
          fecha: new Date(),
          idLeccion,
        }),
      );
      return this.serializeArchivo(saved);
    } catch (error) {
      await this.storageService.deleteFile(objectPath);
      throw error;
    }
  }

  async getDownloadUrl(user: AuthenticatedUser, idArchivo: number) {
    const archivo = await this.archivoRepo.findOne({
      where: { idArchivo },
      relations: ['leccion', 'leccion.modulo'],
    });
    if (!archivo || normalizeStatus(archivo.estado) !== 'activo') {
      throw new NotFoundException('Archivo no encontrado.');
    }

    await this.accessService.assertCanAccessCourseContent(
      user,
      archivo.leccion.modulo.idCurso,
    );

    if (archivo.urlArchivo.startsWith('seed/')) {
      throw new NotFoundException(
        'Este registro es un marcador de ejemplo del seeder. Sube un PDF real para habilitar la descarga.',
      );
    }

    const { signedUrl, expiresIn } = await this.storageService.createSignedUrl(
      archivo.urlArchivo,
    );

    return {
      idArchivo: archivo.idArchivo,
      titulo: archivo.titulo,
      nombreOriginal: archivo.nombreOriginal ?? archivo.nombreAlmacenado,
      tipo: archivo.tipo,
      tamano: archivo.tamano,
      signedUrl,
      expiresIn,
    };
  }

  async update(
    idArchivo: number,
    dto: UpdateArchivoLeccionDto,
    actor: AuthenticatedUser,
  ) {
    const archivo = await this.archivoRepo.findOne({
      where: { idArchivo },
      relations: ['leccion', 'leccion.modulo'],
    });
    if (!archivo) {
      throw new NotFoundException('Archivo no encontrado.');
    }

    await this.accessService.assertCanManageCourse(
      actor,
      archivo.leccion.modulo.idCurso,
    );

    if (dto.orden !== undefined && dto.orden !== archivo.orden) {
      const targetOrden = dto.orden;
      await this.dataSource.transaction(async (manager) => {
        const repo = manager.getRepository(ArchivoLeccion);
        const existingAtTarget = await repo.findOne({
          where: { idLeccion: archivo.idLeccion, orden: targetOrden },
        });
        if (existingAtTarget) {
          const oldOrden = archivo.orden;
          await repo.update(
            { idArchivo: existingAtTarget.idArchivo },
            { orden: 999999 },
          );
          await repo.update({ idArchivo }, { orden: targetOrden });
          await repo.update(
            { idArchivo: existingAtTarget.idArchivo },
            { orden: oldOrden },
          );
        } else {
          await repo.update({ idArchivo }, { orden: targetOrden });
        }
      });
      archivo.orden = targetOrden;
    }

    if (dto.titulo !== undefined) archivo.titulo = dto.titulo.trim();
    if (dto.descripcion !== undefined)
      archivo.descripcion = dto.descripcion?.trim() || null;
    if (dto.estado !== undefined) archivo.estado = dto.estado;

    const saved = await this.archivoRepo.save(archivo);
    return this.serializeArchivo(saved);
  }

  async remove(idArchivo: number, actor: AuthenticatedUser) {
    const archivo = await this.archivoRepo.findOne({
      where: { idArchivo },
      relations: ['leccion', 'leccion.modulo'],
    });
    if (!archivo) {
      throw new NotFoundException('Archivo no encontrado.');
    }

    await this.accessService.assertCanManageCourse(
      actor,
      archivo.leccion.modulo.idCurso,
    );

    await this.archivoRepo.delete({ idArchivo });
    if (!archivo.urlArchivo.startsWith('seed/')) {
      await this.storageService.deleteFile(archivo.urlArchivo);
    }

    return { message: 'Archivo PDF eliminado correctamente.' };
  }

  private sanitizeFilename(filename: string): string {
    const cleaned = filename
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .toLowerCase();
    return cleaned.endsWith('.pdf') ? cleaned : `${cleaned}.pdf`;
  }

  private serializeArchivo(a: ArchivoLeccion) {
    return {
      idArchivo: a.idArchivo,
      titulo: a.titulo,
      descripcion: a.descripcion,
      nombreOriginal: a.nombreOriginal,
      nombreAlmacenado: a.nombreAlmacenado,
      tipo: a.tipo,
      tamano: a.tamano,
      orden: a.orden,
      estado: a.estado,
      fecha: a.fecha,
      idLeccion: a.idLeccion,
    };
  }
}
