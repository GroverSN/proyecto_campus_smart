import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { bigintTransformer } from '../../../common/utils/bigint.transformer';
import { Usuario } from './usuario.entity';
import { Rol } from '../../roles/entities/rol.entity';

@Entity({ name: 'usuario_rol' })
export class UsuarioRol {
  @PrimaryColumn({
    name: 'id_usuario',
    type: 'bigint',
    transformer: bigintTransformer,
  })
  idUsuario: number;

  @PrimaryColumn({
    name: 'id_rol',
    type: 'bigint',
    transformer: bigintTransformer,
  })
  idRol: number;

  @Column({
    name: 'fecha',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  fecha: Date;

  @Column({
    name: 'id_asignador',
    type: 'bigint',
    nullable: true,
    transformer: bigintTransformer,
  })
  idAsignador: number | null;

  @ManyToOne(() => Usuario, (u) => u.usuarioRoles)
  @JoinColumn({ name: 'id_usuario', referencedColumnName: 'idUsuario' })
  usuario: Usuario;

  @ManyToOne(() => Rol, (r) => r.usuarioRoles)
  @JoinColumn({ name: 'id_rol', referencedColumnName: 'idRol' })
  rol: Rol;

  @ManyToOne(() => Usuario, { nullable: true })
  @JoinColumn({ name: 'id_asignador', referencedColumnName: 'idUsuario' })
  asignador: Usuario | null;
}
