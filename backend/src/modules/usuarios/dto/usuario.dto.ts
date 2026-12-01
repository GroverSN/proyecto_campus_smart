import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsDateString,
  IsEmail,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateUsuarioDto {
  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  nombres: string;

  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  apellidoPaterno: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(80)
  apellidoMaterno?: string;

  @ApiProperty()
  @IsString()
  @MinLength(4)
  @MaxLength(30)
  ci: string;

  @ApiProperty()
  @IsEmail()
  @MaxLength(150)
  correo: string;

  @ApiProperty()
  @IsString()
  @MinLength(3)
  @MaxLength(50)
  @Matches(/^[a-zA-Z0-9._-]+$/)
  usuario: string;

  @ApiProperty({ minLength: 8 })
  @IsString()
  @MinLength(8)
  @MaxLength(100)
  password: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(25)
  telefono?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  fechaNac?: string;

  @ApiPropertyOptional({ enum: ['activo', 'inactivo', 'suspendido', 'bloqueado'] })
  @IsOptional()
  @IsIn(['activo', 'inactivo', 'suspendido', 'bloqueado'])
  estado?: string;

  @ApiPropertyOptional({ type: [Number] })
  @IsOptional()
  @IsArray()
  @Type(() => Number)
  @IsInt({ each: true })
  rolesIds?: number[];
}

export class UpdateProfileDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  nombres?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  apellidoPaterno?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(80)
  apellidoMaterno?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(25)
  telefono?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  fotoPerfil?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  fechaNac?: string | null;
}

export class UpdateUsuarioAdminDto extends UpdateProfileDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsEmail()
  @MaxLength(150)
  correo?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(50)
  @Matches(/^[a-zA-Z0-9._-]+$/)
  usuario?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(4)
  @MaxLength(30)
  ci?: string;
}

export class UpdateEstadoUsuarioDto {
  @ApiProperty({ enum: ['activo', 'inactivo', 'suspendido', 'bloqueado'] })
  @IsIn(['activo', 'inactivo', 'suspendido', 'bloqueado'])
  estado: string;
}

export class AssignRolesDto {
  @ApiProperty({ type: [Number] })
  @IsArray()
  @Type(() => Number)
  @IsInt({ each: true })
  rolesIds: number[];
}
