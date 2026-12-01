import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, MaxLength } from 'class-validator';

export class ForgotPasswordDto {
  @ApiProperty({ example: 'estudiante@campussmart.edu' })
  @IsEmail({}, { message: 'Ingresa un correo electronico valido.' })
  @MaxLength(150)
  correo: string;
}
