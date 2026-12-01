import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';
import { CreateSkillDto, UpdateSkillDto } from './dto/skill.dto';
import { SkillsService } from './skills.service';

@ApiTags('Skills')
@ApiBearerAuth()
@Controller('skills')
export class SkillsController {
  constructor(private readonly skillsService: SkillsService) {}

  @Get()
  @ApiOperation({ summary: 'Listar skills registradas' })
  @ApiQuery({ name: 'q', required: false })
  @ApiQuery({ name: 'categoria', required: false })
  @ApiQuery({ name: 'estado', required: false })
  findAll(
    @Query('q') q?: string,
    @Query('categoria') categoria?: string,
    @Query('estado') estado?: string,
  ) {
    return this.skillsService.findAll({ q, categoria, estado });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consultar detalle de una skill' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.skillsService.findOne(id);
  }

  @Post()
  @RequirePermissions('SKILL_GESTIONAR')
  @ApiOperation({ summary: 'Crear nueva skill' })
  create(@Body() dto: CreateSkillDto) {
    return this.skillsService.create(dto);
  }

  @Patch(':id')
  @RequirePermissions('SKILL_GESTIONAR')
  @ApiOperation({ summary: 'Actualizar skill' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateSkillDto) {
    return this.skillsService.update(id, dto);
  }

  @Delete(':id')
  @RequirePermissions('SKILL_GESTIONAR')
  @ApiOperation({ summary: 'Eliminar skill no utilizada en cursos' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.skillsService.remove(id);
  }
}
