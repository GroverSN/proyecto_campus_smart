import {
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { bigintTransformer } from '../../../common/utils/bigint.transformer';
import { Modulo } from '../../modulos/entities/modulo.entity';
import { UsuarioCurso } from './usuario-curso.entity';
import { Inscripcion } from '../../inscripciones/entities/inscripcion.entity';
import { CursoSkillPrerequisito } from '../../skills/entities/curso-skill-prerequisito.entity';
import { CursoSkillGenera } from '../../skills/entities/curso-skill-genera.entity';

@Entity({ name: 'curso' })
export class Curso {
  @PrimaryGeneratedColumn({
    name: 'id_curso',
    type: 'bigint',
    transformer: bigintTransformer,
  })
  idCurso: number;

  @Column({ name: 'titulo', type: 'varchar', length: 200 })
  titulo: string;

  @Column({ name: 'descripcion', type: 'text', nullable: true })
  descripcion: string | null;

  @Column({ name: 'objetivo', type: 'text', nullable: true })
  objetivo: string | null;

  @Column({ name: 'imagen_portada', type: 'text', nullable: true })
  imagenPortada: string | null;

  @Column({ name: 'semestre_recomendado', type: 'smallint', nullable: true })
  semestreRecomendado: number | null;

  @Column({ name: 'estado', type: 'varchar', length: 30, default: 'borrador' })
  estado: string;

  @Column({ name: 'fecha_publicacion', type: 'timestamp', nullable: true })
  fechaPublicacion: Date | null;

  @Column({
    name: 'fecha_modificacion',
    type: 'timestamp',
    nullable: true,
    default: () => 'CURRENT_TIMESTAMP',
  })
  fechaModificacion: Date | null;

  @OneToMany(() => Modulo, (m) => m.curso)
  modulos: Modulo[];

  @OneToMany(() => UsuarioCurso, (uc) => uc.curso)
  usuarioCursos: UsuarioCurso[];

  @OneToMany(() => Inscripcion, (i) => i.curso)
  inscripciones: Inscripcion[];

  @OneToMany(() => CursoSkillPrerequisito, (csp) => csp.curso)
  skillsPrerequisito: CursoSkillPrerequisito[];

  @OneToMany(() => CursoSkillGenera, (csg) => csg.curso)
  skillsGenera: CursoSkillGenera[];
}
