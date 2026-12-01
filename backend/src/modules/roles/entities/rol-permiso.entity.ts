import { Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { bigintTransformer } from '../../../common/utils/bigint.transformer';
import { Rol } from './rol.entity';
import { Permiso } from '../../permisos/entities/permiso.entity';

@Entity({ name: 'rol_permiso' })
export class RolPermiso {
  @PrimaryColumn({
    name: 'id_rol',
    type: 'bigint',
    transformer: bigintTransformer,
  })
  idRol: number;

  @PrimaryColumn({
    name: 'id_permiso',
    type: 'bigint',
    transformer: bigintTransformer,
  })
  idPermiso: number;

  @ManyToOne(() => Rol, (r) => r.rolPermisos)
  @JoinColumn({ name: 'id_rol', referencedColumnName: 'idRol' })
  rol: Rol;

  @ManyToOne(() => Permiso, (p) => p.rolPermisos)
  @JoinColumn({ name: 'id_permiso', referencedColumnName: 'idPermiso' })
  permiso: Permiso;
}
