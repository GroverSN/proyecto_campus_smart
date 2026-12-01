import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateModuloDto {
  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  titulo: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  descripcion?: string;

  @ApiPropertyOptional({ minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  orden?: number;

  @ApiPropertyOptional({ description: 'Requerido en POST /modulos' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  idCurso?: number;
}

export class UpdateModuloDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  titulo?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  descripcion?: string | null;

  @ApiPropertyOptional({ minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  orden?: number;
}

export class ReorderModulosDto {
  @ApiProperty({ type: [Number], description: 'IDs de modulos en el orden deseado' })
  @IsArray()
  @Type(() => Number)
  @IsInt({ each: true })
  modulosIds: number[];
}
