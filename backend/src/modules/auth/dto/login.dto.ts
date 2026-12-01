import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'estudiante@campussmart.edu' })
  @IsEmail({}, { message: 'Ingresa un correo electronico valido.' })
  @MaxLength(150)
  correo: string;

  @ApiProperty({ minLength: 1 })
  @IsString()
  @MinLength(1, { message: 'La contrasena es requerida.' })
  @MaxLength(100)
  password: string;
}
