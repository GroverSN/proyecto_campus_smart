import {
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { bigintTransformer } from '../../../common/utils/bigint.transformer';
import { UsuarioRol } from '../../usuarios/entities/usuario-rol.entity';
import { RolPermiso } from './rol-permiso.entity';

@Entity({ name: 'rol' })
export class Rol {
  @PrimaryGeneratedColumn({
    name: 'id_rol',
    type: 'bigint',
    transformer: bigintTransformer,
  })
  idRol: number;

  @Column({ name: 'nombre', type: 'varchar', length: 60, unique: true })
  nombre: string;

  @Column({ name: 'descripcion', type: 'text', nullable: true })
  descripcion: string | null;

  @Column({ name: 'estado', type: 'varchar', length: 20, default: 'activo' })
  estado: string;

  @OneToMany(() => UsuarioRol, (ur) => ur.rol)
  usuarioRoles: UsuarioRol[];

  @OneToMany(() => RolPermiso, (rp) => rp.rol)
  rolPermisos: RolPermiso[];
}
