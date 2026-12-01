import {
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { bigintTransformer } from '../../../common/utils/bigint.transformer';
import { CursoSkillPrerequisito } from './curso-skill-prerequisito.entity';
import { CursoSkillGenera } from './curso-skill-genera.entity';

@Entity({ name: 'skill' })
export class Skill {
  @PrimaryGeneratedColumn({
    name: 'id_skill',
    type: 'bigint',
    transformer: bigintTransformer,
  })
  idSkill: number;

  @Column({ name: 'nombre', type: 'varchar', length: 150 })
  nombre: string;

  @Column({ name: 'categoria', type: 'varchar', length: 100, nullable: true })
  categoria: string | null;

  @Column({ name: 'estado', type: 'varchar', length: 30, default: 'activo' })
  estado: string;

  @Column({ name: 'descripcion', type: 'text', nullable: true })
  descripcion: string | null;

  @OneToMany(() => CursoSkillPrerequisito, (csp) => csp.skill)
  cursosPrerequisito: CursoSkillPrerequisito[];

  @OneToMany(() => CursoSkillGenera, (csg) => csg.skill)
  cursosGenera: CursoSkillGenera[];
}
