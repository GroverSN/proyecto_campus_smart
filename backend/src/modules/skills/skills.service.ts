import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateSkillDto, UpdateSkillDto } from './dto/skill.dto';
import { CursoSkillGenera } from './entities/curso-skill-genera.entity';
import { CursoSkillPrerequisito } from './entities/curso-skill-prerequisito.entity';
import { Skill } from './entities/skill.entity';

@Injectable()
export class SkillsService {
  constructor(
    @InjectRepository(Skill)
    private readonly skillRepo: Repository<Skill>,
    @InjectRepository(CursoSkillPrerequisito)
    private readonly prereqRepo: Repository<CursoSkillPrerequisito>,
    @InjectRepository(CursoSkillGenera)
    private readonly generaRepo: Repository<CursoSkillGenera>,
  ) {}

  async findAll(params?: { q?: string; categoria?: string; estado?: string }) {
    const qb = this.skillRepo
      .createQueryBuilder('s')
      .orderBy('s.nombre', 'ASC');

    if (params?.q?.trim()) {
      const search = `%${params.q.trim().toLowerCase()}%`;
      qb.andWhere(
        '(LOWER(s.nombre) LIKE :search OR LOWER(COALESCE(s.descripcion, \'\')) LIKE :search)',
        { search },
      );
    }

    if (params?.categoria?.trim()) {
      qb.andWhere('LOWER(s.categoria) = :categoria', {
        categoria: params.categoria.trim().toLowerCase(),
      });
    }

    if (params?.estado?.trim()) {
      qb.andWhere('LOWER(s.estado) = :estado', {
        estado: params.estado.trim().toLowerCase(),
      });
    }

    return qb.getMany();
  }

  async findOne(idSkill: number) {
    const skill = await this.skillRepo.findOne({ where: { idSkill } });
    if (!skill) {
      throw new NotFoundException('Skill no encontrada.');
    }
    return skill;
  }

  async create(dto: CreateSkillDto) {
    const nombre = dto.nombre.trim();
    const existing = await this.skillRepo
      .createQueryBuilder('s')
      .where('LOWER(s.nombre) = :nombre', { nombre: nombre.toLowerCase() })
      .getOne();
    if (existing) {
      throw new ConflictException('Ya existe una skill con ese nombre.');
    }
    return this.skillRepo.save(
      this.skillRepo.create({
        nombre,
        categoria: dto.categoria?.trim() || null,
        descripcion: dto.descripcion?.trim() || null,
        estado: dto.estado ?? 'activo',
      }),
    );
  }

  async update(idSkill: number, dto: UpdateSkillDto) {
    const skill = await this.findOne(idSkill);
    if (dto.nombre !== undefined) skill.nombre = dto.nombre.trim();
    if (dto.categoria !== undefined)
      skill.categoria = dto.categoria?.trim() || null;
    if (dto.descripcion !== undefined)
      skill.descripcion = dto.descripcion?.trim() || null;
    if (dto.estado !== undefined) skill.estado = dto.estado;
    return this.skillRepo.save(skill);
  }

  async remove(idSkill: number) {
    await this.findOne(idSkill);
    const [prereqCount, generaCount] = await Promise.all([
      this.prereqRepo.count({ where: { idSkill } }),
      this.generaRepo.count({ where: { idSkill } }),
    ]);
    if (prereqCount > 0 || generaCount > 0) {
      throw new BadRequestException(
        'No se puede eliminar la skill porque esta asociada a cursos.',
      );
    }
    await this.skillRepo.delete({ idSkill });
    return { message: 'Skill eliminada correctamente.' };
  }
}
