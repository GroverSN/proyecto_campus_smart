import { Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { bigintTransformer } from '../../../common/utils/bigint.transformer';
import { Curso } from '../../cursos/entities/curso.entity';
import { Skill } from './skill.entity';
import { Leccion } from '../../lecciones/entities/leccion.entity';

@Entity({ name: 'curso_skill_genera' })
export class CursoSkillGenera {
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

  @PrimaryColumn({
    name: 'id_leccion',
    type: 'bigint',
    transformer: bigintTransformer,
  })
  idLeccion: number;

  @ManyToOne(() => Curso, (c) => c.skillsGenera)
  @JoinColumn({ name: 'id_curso', referencedColumnName: 'idCurso' })
  curso: Curso;

  @ManyToOne(() => Skill, (s) => s.cursosGenera)
  @JoinColumn({ name: 'id_skill', referencedColumnName: 'idSkill' })
  skill: Skill;

  @ManyToOne(() => Leccion, (l) => l.skillsGenera)
  @JoinColumn({ name: 'id_leccion', referencedColumnName: 'idLeccion' })
  leccion: Leccion;
}
