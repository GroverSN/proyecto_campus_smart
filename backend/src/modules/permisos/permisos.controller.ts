import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';
import { CreatePermisoDto, UpdatePermisoDto } from './dto/permiso.dto';
import { PermisosService } from './permisos.service';

@ApiTags('Permisos')
@ApiBearerAuth()
@Controller('permisos')
export class PermisosController {
  constructor(private readonly permisosService: PermisosService) {}

  @Get()
  @RequirePermissions('PERMISO_GESTIONAR')
  @ApiOperation({ summary: 'Listar catalogo de permisos' })
  findAll() {
    return this.permisosService.findAll();
  }

  @Get(':id')
  @RequirePermissions('PERMISO_GESTIONAR')
  @ApiOperation({ summary: 'Consultar detalle de un permiso' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.permisosService.findOne(id);
  }

  @Post()
  @RequirePermissions('PERMISO_GESTIONAR')
  @ApiOperation({ summary: 'Crear nuevo permiso' })
  create(@Body() dto: CreatePermisoDto) {
    return this.permisosService.create(dto);
  }

  @Patch(':id')
  @RequirePermissions('PERMISO_GESTIONAR')
  @ApiOperation({ summary: 'Actualizar permiso' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePermisoDto,
  ) {
    return this.permisosService.update(id, dto);
  }

  @Delete(':id')
  @RequirePermissions('PERMISO_GESTIONAR')
  @ApiOperation({ summary: 'Eliminar permiso no asignado' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.permisosService.remove(id);
  }
}
