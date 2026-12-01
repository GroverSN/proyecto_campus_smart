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
import { Modulo } from '../../modulos/entities/modulo.entity';
import { ArchivoLeccion } from '../../archivos-leccion/entities/archivo-leccion.entity';
import { CursoSkillGenera } from '../../skills/entities/curso-skill-genera.entity';

@Entity({ name: 'leccion' })
@Unique(['idModulo', 'orden'])
export class Leccion {
  @PrimaryGeneratedColumn({
    name: 'id_leccion',
    type: 'bigint',
    transformer: bigintTransformer,
  })
  idLeccion: number;

  @Column({ name: 'titulo', type: 'varchar', length: 200 })
  titulo: string;

  @Column({ name: 'descripcion', type: 'text', nullable: true })
  descripcion: string | null;

  @Column({ name: 'orden', type: 'integer' })
  orden: number;

  @Column({ name: 'introduccion', type: 'text', nullable: true })
  introduccion: string | null;

  @Column({
    name: 'id_modulo',
    type: 'bigint',
    transformer: bigintTransformer,
  })
  idModulo: number;

  @ManyToOne(() => Modulo, (m) => m.lecciones)
  @JoinColumn({ name: 'id_modulo', referencedColumnName: 'idModulo' })
  modulo: Modulo;

  @OneToMany(() => ArchivoLeccion, (al) => al.leccion)
  archivos: ArchivoLeccion[];

  @OneToMany(() => CursoSkillGenera, (csg) => csg.leccion)
  skillsGenera: CursoSkillGenera[];
}
