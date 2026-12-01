import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { bigintTransformer } from '../../../common/utils/bigint.transformer';
import { Leccion } from '../../lecciones/entities/leccion.entity';

@Entity({ name: 'archivo_leccion' })
@Unique(['idLeccion', 'orden'])
export class ArchivoLeccion {
  @PrimaryGeneratedColumn({
    name: 'id_archivo',
    type: 'bigint',
    transformer: bigintTransformer,
  })
  idArchivo: number;

  @Column({ name: 'titulo', type: 'varchar', length: 200 })
  titulo: string;

  @Column({ name: 'descripcion', type: 'text', nullable: true })
  descripcion: string | null;

  @Column({
    name: 'nombre_original',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  nombreOriginal: string | null;

  @Column({ name: 'nombre_almacenado', type: 'varchar', length: 255 })
  nombreAlmacenado: string;

  @Column({ name: 'url_archivo', type: 'text' })
  urlArchivo: string;

  @Column({ name: 'tipo', type: 'varchar', length: 50 })
  tipo: string;

  @Column({
    name: 'tamano',
    type: 'bigint',
    transformer: bigintTransformer,
  })
  tamano: number;

  @Column({ name: 'orden', type: 'integer' })
  orden: number;

  @Column({ name: 'estado', type: 'varchar', length: 20, default: 'activo' })
  estado: string;

  @Column({
    name: 'fecha',
    type: 'timestamp',
    nullable: true,
    default: () => 'CURRENT_TIMESTAMP',
  })
  fecha: Date | null;

  @Column({
    name: 'id_leccion',
    type: 'bigint',
    transformer: bigintTransformer,
  })
  idLeccion: number;

  @ManyToOne(() => Leccion, (l) => l.archivos)
  @JoinColumn({ name: 'id_leccion', referencedColumnName: 'idLeccion' })
  leccion: Leccion;
}
