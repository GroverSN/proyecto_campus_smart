import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateCursoDto {
  @ApiProperty({ example: 'Estructuras de Datos en TypeScript' })
  @IsString()
  @MinLength(3)
  @MaxLength(200)
  titulo: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(3000)
  descripcion?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  objetivo?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  imagenPortada?: string;

  @ApiPropertyOptional({ minimum: 1, maximum: 12 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  semestreRecomendado?: number;

  @ApiPropertyOptional({ enum: ['borrador', 'publicado', 'archivado'] })
  @IsOptional()
  @IsIn(['borrador', 'publicado', 'archivado'])
  estado?: string;
}

export class UpdateCursoDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(200)
  titulo?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(3000)
  descripcion?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  objetivo?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  imagenPortada?: string | null;

  @ApiPropertyOptional({ minimum: 1, maximum: 12 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  semestreRecomendado?: number | null;
}

export class UpdateEstadoCursoDto {
  @ApiProperty({ enum: ['borrador', 'publicado', 'archivado'] })
  @IsIn(['borrador', 'publicado', 'archivado'])
  estado: string;
}

export class AssignColaboradorDto {
  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  idUsuario: number;

  @ApiProperty({ enum: ['creador', 'colaborador'] })
  @IsIn(['creador', 'colaborador'])
  rol: 'creador' | 'colaborador';
}

export class SetCursoPrerequisitosDto {
  @ApiProperty({ type: [Number] })
  @IsArray()
  @Type(() => Number)
  @IsInt({ each: true })
  skillsIds: number[];
}

export class AddCursoSkillGeneraDto {
  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  idSkill: number;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  idLeccion: number;
}
