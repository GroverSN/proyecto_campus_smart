import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { bigintTransformer } from '../../../common/utils/bigint.transformer';
import { Usuario } from '../../usuarios/entities/usuario.entity';

@Entity({ name: 'token_revocado' })
export class TokenRevocado {
  @PrimaryGeneratedColumn({
    name: 'id_revocado',
    type: 'bigint',
    transformer: bigintTransformer,
  })
  idRevocado: number;

  @Column({ name: 'jti', type: 'varchar', length: 100, unique: true })
  jti: string;

  @Column({
    name: 'id_usuario',
    type: 'bigint',
    transformer: bigintTransformer,
  })
  idUsuario: number;

  @Column({ name: 'expira_en', type: 'timestamp' })
  expiraEn: Date;

  @Column({
    name: 'revocado_en',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  revocadoEn: Date;

  @ManyToOne(() => Usuario)
  @JoinColumn({ name: 'id_usuario', referencedColumnName: 'idUsuario' })
  usuario: Usuario;
}
