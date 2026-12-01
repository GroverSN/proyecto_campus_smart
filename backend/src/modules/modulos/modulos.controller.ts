import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  AuthenticatedUser,
  CurrentUser,
} from '../../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';
import {
  CreateModuloDto,
  ReorderModulosDto,
  UpdateModuloDto,
} from './dto/modulo.dto';
import { ModulosService } from './modulos.service';

@ApiTags('Modulos')
@ApiBearerAuth()
@Controller()
export class ModulosController {
  constructor(private readonly modulosService: ModulosService) {}

  @Get('cursos/:idCurso/modulos')
  @ApiOperation({ summary: 'Listar modulos ordenados de un curso' })
  findByCurso(
    @CurrentUser() user: AuthenticatedUser,
    @Param('idCurso', ParseIntPipe) idCurso: number,
  ) {
    return this.modulosService.findByCurso(user, idCurso);
  }

  @Post('cursos/:idCurso/modulos')
  @RequirePermissions('CONTENIDO_GESTIONAR')
  @ApiOperation({ summary: 'Crear modulo dentro de un curso' })
  createForCurso(
    @Param('idCurso', ParseIntPipe) idCurso: number,
    @Body() dto: CreateModuloDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.modulosService.create(idCurso, dto, actor);
  }

  @Put('cursos/:idCurso/modulos/reordenar')
  @RequirePermissions('CONTENIDO_GESTIONAR')
  @ApiOperation({ summary: 'Reordenar modulos de un curso' })
  reorder(
    @Param('idCurso', ParseIntPipe) idCurso: number,
    @Body() dto: ReorderModulosDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.modulosService.reorder(idCurso, dto, actor);
  }

  @Post('modulos')
  @RequirePermissions('CONTENIDO_GESTIONAR')
  @ApiOperation({ summary: 'Crear modulo indicando idCurso' })
  create(
    @Body() dto: CreateModuloDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    if (!dto.idCurso) {
      throw new BadRequestException('El campo idCurso es requerido.');
    }
    return this.modulosService.create(dto.idCurso, dto, actor);
  }

  @Get('modulos/:id')
  @ApiOperation({ summary: 'Consultar detalle de un modulo' })
  findOne(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.modulosService.findOne(user, id);
  }

  @Patch('modulos/:id')
  @RequirePermissions('CONTENIDO_GESTIONAR')
  @ApiOperation({ summary: 'Actualizar modulo' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateModuloDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.modulosService.update(id, dto, actor);
  }

  @Delete('modulos/:id')
  @RequirePermissions('CONTENIDO_GESTIONAR')
  @ApiOperation({ summary: 'Eliminar modulo sin lecciones' })
  remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.modulosService.remove(id, actor);
  }
}
