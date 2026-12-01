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
  CreateLeccionDto,
  ReorderLeccionesDto,
  UpdateLeccionDto,
} from './dto/leccion.dto';
import { LeccionesService } from './lecciones.service';

@ApiTags('Lecciones')
@ApiBearerAuth()
@Controller()
export class LeccionesController {
  constructor(private readonly leccionesService: LeccionesService) {}

  @Get('modulos/:idModulo/lecciones')
  @ApiOperation({ summary: 'Listar lecciones ordenadas de un modulo' })
  findByModulo(
    @CurrentUser() user: AuthenticatedUser,
    @Param('idModulo', ParseIntPipe) idModulo: number,
  ) {
    return this.leccionesService.findByModulo(user, idModulo);
  }

  @Post('modulos/:idModulo/lecciones')
  @RequirePermissions('CONTENIDO_GESTIONAR')
  @ApiOperation({ summary: 'Crear leccion dentro de un modulo' })
  createForModulo(
    @Param('idModulo', ParseIntPipe) idModulo: number,
    @Body() dto: CreateLeccionDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.leccionesService.create(idModulo, dto, actor);
  }

  @Put('modulos/:idModulo/lecciones/reordenar')
  @RequirePermissions('CONTENIDO_GESTIONAR')
  @ApiOperation({ summary: 'Reordenar lecciones de un modulo' })
  reorder(
    @Param('idModulo', ParseIntPipe) idModulo: number,
    @Body() dto: ReorderLeccionesDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.leccionesService.reorder(idModulo, dto, actor);
  }

  @Post('lecciones')
  @RequirePermissions('CONTENIDO_GESTIONAR')
  @ApiOperation({ summary: 'Crear leccion indicando idModulo' })
  create(
    @Body() dto: CreateLeccionDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    if (!dto.idModulo) {
      throw new BadRequestException('El campo idModulo es requerido.');
    }
    return this.leccionesService.create(dto.idModulo, dto, actor);
  }

  @Get('lecciones/:id')
  @ApiOperation({
    summary: 'Consultar detalle completo de una leccion (requiere acceso al curso)',
  })
  findOne(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.leccionesService.findOne(user, id);
  }

  @Patch('lecciones/:id')
  @RequirePermissions('CONTENIDO_GESTIONAR')
  @ApiOperation({ summary: 'Actualizar leccion' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateLeccionDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.leccionesService.update(id, dto, actor);
  }

  @Delete('lecciones/:id')
  @RequirePermissions('CONTENIDO_GESTIONAR')
  @ApiOperation({ summary: 'Eliminar leccion sin archivos' })
  remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.leccionesService.remove(id, actor);
  }
}
