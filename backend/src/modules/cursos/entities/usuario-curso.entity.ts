import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { bigintTransformer } from '../../../common/utils/bigint.transformer';
import { Usuario } from '../../usuarios/entities/usuario.entity';
import { Curso } from './curso.entity';

@Entity({ name: 'usuario_curso' })
export class UsuarioCurso {
  @PrimaryColumn({
    name: 'id_usuario',
    type: 'bigint',
    transformer: bigintTransformer,
  })
  idUsuario: number;

  @PrimaryColumn({
    name: 'id_curso',
    type: 'bigint',
    transformer: bigintTransformer,
  })
  idCurso: number;

  @Column({ name: 'rol', type: 'varchar', length: 20 })
  rol: 'creador' | 'colaborador';

  @ManyToOne(() => Usuario)
  @JoinColumn({ name: 'id_usuario', referencedColumnName: 'idUsuario' })
  usuario: Usuario;

  @ManyToOne(() => Curso, (c) => c.usuarioCursos)
  @JoinColumn({ name: 'id_curso', referencedColumnName: 'idCurso' })
  curso: Curso;
}
