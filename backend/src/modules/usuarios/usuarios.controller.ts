import {
  Body,
  Controller,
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
import {
  AssignRolesDto,
  CreateUsuarioDto,
  UpdateEstadoUsuarioDto,
  UpdateProfileDto,
  UpdateUsuarioAdminDto,
} from './dto/usuario.dto';
import { UsuariosService } from './usuarios.service';

@ApiTags('Usuarios')
@ApiBearerAuth()
@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  @Get('me')
  @ApiOperation({ summary: 'Obtener perfil completo del usuario autenticado' })
  getMe(@CurrentUser() user: AuthenticatedUser) {
    return this.usuariosService.findOne(user.idUsuario);
  }

  @Patch('me')
  @ApiOperation({ summary: 'Actualizar datos basicos del perfil propio' })
  updateMe(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.usuariosService.updateMe(user.idUsuario, dto);
  }

  @Get()
  @RequirePermissions('USUARIO_GESTIONAR')
  @ApiOperation({ summary: 'Listar usuarios (administracion)' })
  @ApiQuery({ name: 'q', required: false })
  @ApiQuery({ name: 'estado', required: false })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  findAll(
    @Query('q') q?: string,
    @Query('estado') estado?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.usuariosService.findAll({
      q,
      estado,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 20,
    });
  }

  @Post()
  @RequirePermissions('USUARIO_GESTIONAR')
  @ApiOperation({ summary: 'Crear usuario desde administracion' })
  create(
    @Body() dto: CreateUsuarioDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.usuariosService.create(dto, actor.idUsuario);
  }

  @Get(':id')
  @RequirePermissions('USUARIO_GESTIONAR')
  @ApiOperation({ summary: 'Consultar detalle de usuario por ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.usuariosService.findOne(id);
  }

  @Patch(':id')
  @RequirePermissions('USUARIO_GESTIONAR')
  @ApiOperation({ summary: 'Actualizar datos de usuario desde administracion' })
  updateAdmin(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUsuarioAdminDto,
  ) {
    return this.usuariosService.updateAdmin(id, dto);
  }

  @Patch(':id/estado')
  @RequirePermissions('USUARIO_GESTIONAR')
  @ApiOperation({ summary: 'Activar, desactivar o suspender usuario' })
  updateEstado(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateEstadoUsuarioDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.usuariosService.updateEstado(id, dto, actor.idUsuario);
  }

  @Put(':id/roles')
  @RequirePermissions('USUARIO_GESTIONAR', 'ROL_GESTIONAR')
  @ApiOperation({ summary: 'Asignar roles a un usuario' })
  assignRoles(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AssignRolesDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.usuariosService.assignRoles(id, dto, actor.idUsuario);
  }
}
