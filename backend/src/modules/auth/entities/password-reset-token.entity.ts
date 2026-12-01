import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { bigintTransformer } from '../../../common/utils/bigint.transformer';
import { Usuario } from '../../usuarios/entities/usuario.entity';

@Entity({ name: 'password_reset_token' })
export class PasswordResetToken {
  @PrimaryGeneratedColumn({
    name: 'id_token',
    type: 'bigint',
    transformer: bigintTransformer,
  })
  idToken: number;

  @Column({
    name: 'id_usuario',
    type: 'bigint',
    transformer: bigintTransformer,
  })
  idUsuario: number;

  @Column({ name: 'token_hash', type: 'varchar', length: 255, unique: true })
  tokenHash: string;

  @Column({ name: 'expira_en', type: 'timestamp' })
  expiraEn: Date;

  @Column({ name: 'usado_en', type: 'timestamp', nullable: true })
  usadoEn: Date | null;

  @Column({
    name: 'creado_en',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  creadoEn: Date;

  @ManyToOne(() => Usuario)
  @JoinColumn({ name: 'id_usuario', referencedColumnName: 'idUsuario' })
  usuario: Usuario;
}
