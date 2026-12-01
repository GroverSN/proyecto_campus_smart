import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreatePermisoDto {
  @ApiProperty({ example: 'REPORTE_VER' })
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  @Matches(/^[A-Z0-9_]+$/, {
    message: 'El codigo del permiso debe estar en MAYUSCULAS con guion bajo.',
  })
  codigo: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  descripcion?: string;

  @ApiPropertyOptional({ example: 'reportes' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  modulo?: string;

  @ApiPropertyOptional({ enum: ['activo', 'inactivo'] })
  @IsOptional()
  @IsIn(['activo', 'inactivo'])
  estado?: string;
}

export class UpdatePermisoDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  descripcion?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  modulo?: string | null;

  @ApiPropertyOptional({ enum: ['activo', 'inactivo'] })
  @IsOptional()
  @IsIn(['activo', 'inactivo'])
  estado?: string;
}
