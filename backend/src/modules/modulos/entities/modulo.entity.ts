import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { bigintTransformer } from '../../../common/utils/bigint.transformer';
import { Curso } from '../../cursos/entities/curso.entity';
import { Leccion } from '../../lecciones/entities/leccion.entity';

@Entity({ name: 'modulo' })
@Unique(['idCurso', 'orden'])
export class Modulo {
  @PrimaryGeneratedColumn({
    name: 'id_modulo',
    type: 'bigint',
    transformer: bigintTransformer,
  })
  idModulo: number;

  @Column({ name: 'titulo', type: 'varchar', length: 200 })
  titulo: string;

  @Column({ name: 'descripcion', type: 'text', nullable: true })
  descripcion: string | null;

  @Column({ name: 'orden', type: 'integer' })
  orden: number;

  @Column({
    name: 'id_curso',
    type: 'bigint',
    transformer: bigintTransformer,
  })
  idCurso: number;

  @ManyToOne(() => Curso, (c) => c.modulos)
  @JoinColumn({ name: 'id_curso', referencedColumnName: 'idCurso' })
  curso: Curso;

  @OneToMany(() => Leccion, (l) => l.modulo)
  lecciones: Leccion[];
}
