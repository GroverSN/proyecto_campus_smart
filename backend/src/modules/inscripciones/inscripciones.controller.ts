import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import {
  AuthenticatedUser,
  CurrentUser,
} from '../../../common/decorators/current-user.decorator';
import { CreateInscripcionDto } from './dto/inscripcion.dto';
import { InscripcionesService } from './inscripciones.service';

@ApiTags('Inscripciones')
@ApiBearerAuth()
@Controller()
export class InscripcionesController {
  constructor(private readonly inscripcionesService: InscripcionesService) {}

  @Post('cursos/:idCurso/inscripcion')
  @ApiOperation({ summary: 'Solicitar inscripcion a un curso' })
  requestForCourse(
    @CurrentUser() user: AuthenticatedUser,
    @Param('idCurso', ParseIntPipe) idCurso: number,
  ) {
    return this.inscripcionesService.requestEnrollment(user, idCurso);
  }

  @Post('inscripciones')
  @ApiOperation({ summary: 'Solicitar inscripcion indicando idCurso en el cuerpo' })
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateInscripcionDto,
  ) {
    return this.inscripcionesService.requestEnrollment(user, dto.idCurso);
  }

  @Get('usuarios/me/inscripciones')
  @ApiOperation({ summary: 'Consultar mis inscripciones' })
  findMine(@CurrentUser() user: AuthenticatedUser) {
    return this.inscripcionesService.findMine(user);
  }

  @Get('inscripciones')
  @ApiOperation({ summary: 'Listar solicitudes de inscripcion (administracion/docente)' })
  @ApiQuery({ name: 'estado', required: false })
  @ApiQuery({ name: 'idCurso', required: false, type: Number })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  findAll(
    @CurrentUser() user: AuthenticatedUser,
    @Query('estado') estado?: string,
    @Query('idCurso') idCurso?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.inscripcionesService.findAll(user, {
      estado,
      idCurso: idCurso ? Number(idCurso) : undefined,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 20,
    });
  }

  @Get('inscripciones/:id')
  @ApiOperation({ summary: 'Consultar detalle de una inscripcion' })
  findOne(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.inscripcionesService.findOne(user, id);
  }

  @Patch('inscripciones/:id/aprobar')
  @ApiOperation({ summary: 'Aprobar solicitud de inscripcion' })
  approve(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.inscripcionesService.approve(user, id);
  }

  @Patch('inscripciones/:id/rechazar')
  @ApiOperation({ summary: 'Rechazar solicitud de inscripcion' })
  reject(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.inscripcionesService.reject(user, id);
  }

  @Patch('inscripciones/:id/cancelar')
  @ApiOperation({ summary: 'Cancelar inscripcion propia o administrada' })
  cancel(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.inscripcionesService.cancel(user, id);
  }
}
