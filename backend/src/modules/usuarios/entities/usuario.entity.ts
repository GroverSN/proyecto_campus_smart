import {
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { bigintTransformer } from '../../../common/utils/bigint.transformer';
import { UsuarioRol } from './usuario-rol.entity';

@Entity({ name: 'usuario' })
export class Usuario {
  @PrimaryGeneratedColumn({
    name: 'id_usuario',
    type: 'bigint',
    transformer: bigintTransformer,
  })
  idUsuario: number;

  @Column({ name: 'nombres', type: 'varchar', length: 100 })
  nombres: string;

  @Column({ name: 'apellido_paterno', type: 'varchar', length: 80 })
  apellidoPaterno: string;

  @Column({
    name: 'apellido_materno',
    type: 'varchar',
    length: 80,
    nullable: true,
  })
  apellidoMaterno: string | null;

  @Column({ name: 'ci', type: 'varchar', length: 30, unique: true })
  ci: string;

  @Column({ name: 'correo', type: 'varchar', length: 150, unique: true })
  correo: string;

  @Column({ name: 'usuario', type: 'varchar', length: 50, unique: true })
  usuario: string;

  @Column({ name: 'password_hash', type: 'varchar', length: 255, select: false })
  passwordHash: string;

  @Column({ name: 'telefono', type: 'varchar', length: 25, nullable: true })
  telefono: string | null;

  @Column({ name: 'foto_perfil', type: 'text', nullable: true })
  fotoPerfil: string | null;

  @Column({ name: 'fecha_nac', type: 'date', nullable: true })
  fechaNac: string | null;

  @Column({ name: 'estado', type: 'varchar', length: 20, default: 'activo' })
  estado: string;

  @OneToMany(() => UsuarioRol, (ur) => ur.usuario)
  usuarioRoles: UsuarioRol[];
}
