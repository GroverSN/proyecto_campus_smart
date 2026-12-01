import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { memoryStorage } from 'multer';
import {
  AuthenticatedUser,
  CurrentUser,
} from '../../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';
import { ArchivosLeccionService } from './archivos-leccion.service';
import {
  UpdateArchivoLeccionDto,
  UploadArchivoLeccionDto,
} from './dto/archivo-leccion.dto';

@ApiTags('Archivos de Leccion')
@ApiBearerAuth()
@Controller()
export class ArchivosLeccionController {
  constructor(private readonly archivosService: ArchivosLeccionService) {}

  @Get('lecciones/:idLeccion/archivos')
  @ApiOperation({ summary: 'Listar PDFs activos de una leccion' })
  findByLeccion(
    @CurrentUser() user: AuthenticatedUser,
    @Param('idLeccion', ParseIntPipe) idLeccion: number,
  ) {
    return this.archivosService.findByLeccion(user, idLeccion);
  }

  @Post('lecciones/:idLeccion/archivos')
  @RequirePermissions('CONTENIDO_GESTIONAR')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file', 'titulo'],
      properties: {
        file: { type: 'string', format: 'binary' },
        titulo: { type: 'string' },
        descripcion: { type: 'string' },
        orden: { type: 'integer' },
      },
    },
  })
  @ApiOperation({ summary: 'Subir archivo PDF a Supabase Storage para la leccion' })
  upload(
    @Param('idLeccion', ParseIntPipe) idLeccion: number,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body() dto: UploadArchivoLeccionDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.archivosService.upload(idLeccion, file, dto, actor);
  }

  @Get('archivos-leccion/:id')
  @ApiOperation({ summary: 'Consultar metadatos de un archivo PDF' })
  findOne(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.archivosService.findOne(user, id);
  }

  @Get('archivos-leccion/:id/url-descarga')
  @ApiOperation({
    summary: 'Generar URL firmada temporal para descargar/visualizar un PDF protegido',
  })
  getDownloadUrl(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.archivosService.getDownloadUrl(user, id);
  }

  @Patch('archivos-leccion/:id')
  @RequirePermissions('CONTENIDO_GESTIONAR')
  @ApiOperation({ summary: 'Actualizar metadatos o estado de un PDF' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateArchivoLeccionDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.archivosService.update(id, dto, actor);
  }

  @Delete('archivos-leccion/:id')
  @RequirePermissions('CONTENIDO_GESTIONAR')
  @ApiOperation({ summary: 'Eliminar archivo PDF de BD y Supabase Storage' })
  remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.archivosService.remove(id, actor);
  }
}
