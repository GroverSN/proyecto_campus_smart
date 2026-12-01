import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class ResetPasswordDto {
  @ApiProperty({ description: 'Token de recuperacion enviado por correo' })
  @IsString()
  @MinLength(16)
  @MaxLength(200)
  token: string;

  @ApiProperty({ minLength: 8 })
  @IsString()
  @MinLength(8, { message: 'La nueva contrasena debe tener al menos 8 caracteres.' })
  @MaxLength(100)
  nuevaContrasena: string;
}
