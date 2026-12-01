import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt } from 'class-validator';

export class CreateInscripcionDto {
  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  idCurso: number;
}
