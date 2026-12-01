import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { bigintTransformer } from '../../../common/utils/bigint.transformer';
import { Usuario } from '../../usuarios/entities/usuario.entity';
import { Curso } from '../../cursos/entities/curso.entity';

@Entity({ name: 'inscripcion' })
@Unique(['idUsuario', 'idCurso'])
export class Inscripcion {
  @PrimaryGeneratedColumn({
    name: 'id_inscripcion',
    type: 'bigint',
    transformer: bigintTransformer,
  })
  idInscripcion: number;

  @Column({
    name: 'fecha_solicitud',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  fechaSolicitud: Date;

  @Column({ name: 'fecha_aprobacion', type: 'timestamp', nullable: true })
  fechaAprobacion: Date | null;

  @Column({ name: 'estado', type: 'varchar', length: 30, default: 'pendiente' })
  estado: string;

  @Column({
    name: 'id_usuario',
    type: 'bigint',
    transformer: bigintTransformer,
  })
  idUsuario: number;

  @Column({
    name: 'id_curso',
    type: 'bigint',
    transformer: bigintTransformer,
  })
  idCurso: number;

  @ManyToOne(() => Usuario)
  @JoinColumn({ name: 'id_usuario', referencedColumnName: 'idUsuario' })
  usuario: Usuario;

  @ManyToOne(() => Curso, (c) => c.inscripciones)
  @JoinColumn({ name: 'id_curso', referencedColumnName: 'idCurso' })
  curso: Curso;
}
