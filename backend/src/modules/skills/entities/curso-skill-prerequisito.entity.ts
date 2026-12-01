import { Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { bigintTransformer } from '../../../common/utils/bigint.transformer';
import { Curso } from '../../cursos/entities/curso.entity';
import { Skill } from './skill.entity';

@Entity({ name: 'curso_skill_prerequisito' })
export class CursoSkillPrerequisito {
  @PrimaryColumn({
    name: 'id_curso',
    type: 'bigint',
    transformer: bigintTransformer,
  })
  idCurso: number;

  @PrimaryColumn({
    name: 'id_skill',
    type: 'bigint',
    transformer: bigintTransformer,
  })
  idSkill: number;

  @ManyToOne(() => Curso, (c) => c.skillsPrerequisito)
  @JoinColumn({ name: 'id_curso', referencedColumnName: 'idCurso' })
  curso: Curso;

  @ManyToOne(() => Skill, (s) => s.cursosPrerequisito)
  @JoinColumn({ name: 'id_skill', referencedColumnName: 'idSkill' })
  skill: Skill;
}
