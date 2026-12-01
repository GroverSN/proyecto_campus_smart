import {
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { bigintTransformer } from '../../../common/utils/bigint.transformer';
import { RolPermiso } from '../../roles/entities/rol-permiso.entity';

@Entity({ name: 'permiso' })
export class Permiso {
  @PrimaryGeneratedColumn({
    name: 'id_permiso',
    type: 'bigint',
    transformer: bigintTransformer,
  })
  idPermiso: number;

  @Column({ name: 'codigo', type: 'varchar', length: 100, unique: true })
  codigo: string;

  @Column({ name: 'descripcion', type: 'text', nullable: true })
  descripcion: string | null;

  @Column({ name: 'modulo', type: 'varchar', length: 100, nullable: true })
  modulo: string | null;

  @Column({ name: 'estado', type: 'varchar', length: 20, default: 'activo' })
  estado: string;

  @OneToMany(() => RolPermiso, (rp) => rp.permiso)
  rolPermisos: RolPermiso[];
}
