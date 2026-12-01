import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEmail,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'Juan Pablo' })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  nombres: string;

  @ApiProperty({ example: 'Perez' })
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  apellidoPaterno: string;

  @ApiPropertyOptional({ example: 'Lopez' })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  apellidoMaterno?: string;

  @ApiProperty({ example: '8345120' })
  @IsString()
  @MinLength(4)
  @MaxLength(30)
  ci: string;

  @ApiProperty({ example: 'juan.perez@umsa.bo' })
  @IsEmail()
  @MaxLength(150)
  correo: string;

  @ApiProperty({ example: 'jperez' })
  @IsString()
  @MinLength(3)
  @MaxLength(50)
  @Matches(/^[a-zA-Z0-9._-]+$/, {
    message: 'El usuario solo puede contener letras, numeros, puntos, guiones y guion bajo.',
  })
  usuario: string;

  @ApiProperty({ minLength: 8 })
  @IsString()
  @MinLength(8, { message: 'La contrasena debe tener al menos 8 caracteres.' })
  @MaxLength(100)
  password: string;

  @ApiPropertyOptional({ example: '71234567' })
  @IsOptional()
  @IsString()
  @MaxLength(25)
  telefono?: string;

  @ApiPropertyOptional({ example: '2002-05-14' })
  @IsOptional()
  @IsDateString()
  fechaNac?: string;
}
