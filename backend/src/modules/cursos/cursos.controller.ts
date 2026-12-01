import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import {
  AuthenticatedUser,
  CurrentUser,
} from '../../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';
import { CursosService } from './cursos.service';
import {
  AddCursoSkillGeneraDto,
  AssignColaboradorDto,
  CreateCursoDto,
  SetCursoPrerequisitosDto,
  UpdateCursoDto,
  UpdateEstadoCursoDto,
} from './dto/curso.dto';

@ApiTags('Cursos')
@ApiBearerAuth()
@Controller('cursos')
export class CursosController {
  constructor(private readonly cursosService: CursosService) {}

  @Get()
  @ApiOperation({ summary: 'Listar y buscar cursos del catalogo' })
  @ApiQuery({ name: 'q', required: false })
  @ApiQuery({ name: 'estado', required: false })
  @ApiQuery({ name: 'semestre', required: false, type: Number })
  @ApiQuery({ name: 'idSkill', required: false, type: Number })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  findAll(
    @CurrentUser() user: AuthenticatedUser,
    @Query('q') q?: string,
    @Query('estado') estado?: string,
    @Query('semestre') semestre?: string,
    @Query('idSkill') idSkill?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.cursosService.findAll(user, {
      q,
      estado,
      semestre: semestre ? Number(semestre) : undefined,
      idSkill: idSkill ? Number(idSkill) : undefined,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 20,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consultar detalle de un curso' })
  findOne(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.cursosService.findOne(user, id);
  }

  @Get(':id/estructura')
  @ApiOperation({
    summary:
      'Consultar estructura completa del curso (contenido restringido segun inscripcion)',
  })
  getEstructura(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.cursosService.getEstructura(user, id);
  }

  @Post()
  @RequirePermissions('CURSOS_GESTION')
  @ApiOperation({ summary: 'Crear nuevo curso y asignar al autor como creador' })
  create(
    @Body() dto: CreateCursoDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.cursosService.create(dto, actor);
  }

  @Patch(':id')
  @RequirePermissions('CURSOS_GESTION')
  @ApiOperation({ summary: 'Editar informacion del curso' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCursoDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.cursosService.update(id, dto, actor);
  }

  @Patch(':id/estado')
  @RequirePermissions('CURSOS_GESTION')
  @ApiOperation({ summary: 'Publicar, despublicar o archivar curso' })
  updateEstado(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateEstadoCursoDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.cursosService.updateEstado(id, dto, actor);
  }

  @Post(':id/colaboradores')
  @RequirePermissions('CURSOS_GESTION')
  @ApiOperation({ summary: 'Asignar creador o colaborador al curso' })
  assignColaborador(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AssignColaboradorDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.cursosService.assignColaborador(id, dto, actor);
  }

  @Delete(':id/colaboradores/:idUsuario')
  @RequirePermissions('CURSOS_GESTION')
  @ApiOperation({ summary: 'Quitar colaborador del curso' })
  removeColaborador(
    @Param('id', ParseIntPipe) id: number,
    @Param('idUsuario', ParseIntPipe) idUsuario: number,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.cursosService.removeColaborador(id, idUsuario, actor);
  }

  @Put(':id/skills-prerequisito')
  @RequirePermissions('CURSOS_GESTION')
  @ApiOperation({ summary: 'Definir skills prerequisito de un curso' })
  setPrerequisitos(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: SetCursoPrerequisitosDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.cursosService.setPrerequisitos(id, dto, actor);
  }

  @Post(':id/skills-genera')
  @RequirePermissions('CURSOS_GESTION')
  @ApiOperation({ summary: 'Asociar skill generada por una leccion del curso' })
  addSkillGenera(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AddCursoSkillGeneraDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.cursosService.addSkillGenera(id, dto, actor);
  }

  @Delete(':id/skills-genera/:idSkill/:idLeccion')
  @RequirePermissions('CURSOS_GESTION')
  @ApiOperation({ summary: 'Eliminar skill generada de una leccion del curso' })
  removeSkillGenera(
    @Param('id', ParseIntPipe) id: number,
    @Param('idSkill', ParseIntPipe) idSkill: number,
    @Param('idLeccion', ParseIntPipe) idLeccion: number,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.cursosService.removeSkillGenera(id, idSkill, idLeccion, actor);
  }
}
