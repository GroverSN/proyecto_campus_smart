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
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';
import { AssignPermisosDto, CreateRolDto, UpdateRolDto } from './dto/rol.dto';
import { RolesService } from './roles.service';

@ApiTags('Roles')
@ApiBearerAuth()
@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  @RequirePermissions('ROL_GESTIONAR')
  @ApiOperation({ summary: 'Listar roles y sus permisos asignados' })
  findAll() {
    return this.rolesService.findAll();
  }

  @Get(':id')
  @RequirePermissions('ROL_GESTIONAR')
  @ApiOperation({ summary: 'Consultar detalle de un rol' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.rolesService.findOne(id);
  }

  @Post()
  @RequirePermissions('ROL_GESTIONAR')
  @ApiOperation({ summary: 'Crear nuevo rol' })
  create(@Body() dto: CreateRolDto) {
    return this.rolesService.create(dto);
  }

  @Patch(':id')
  @RequirePermissions('ROL_GESTIONAR')
  @ApiOperation({ summary: 'Editar rol existente' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateRolDto) {
    return this.rolesService.update(id, dto);
  }

  @Delete(':id')
  @RequirePermissions('ROL_GESTIONAR')
  @ApiOperation({ summary: 'Eliminar rol sin usuarios asignados' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.rolesService.remove(id);
  }

  @Put(':id/permisos')
  @RequirePermissions('ROL_GESTIONAR', 'PERMISO_GESTIONAR')
  @ApiOperation({ summary: 'Asignar lista de permisos a un rol' })
  assignPermisos(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AssignPermisosDto,
  ) {
    return this.rolesService.assignPermisos(id, dto);
  }
}
