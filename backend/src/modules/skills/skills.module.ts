import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CursoSkillGenera } from './entities/curso-skill-genera.entity';
import { CursoSkillPrerequisito } from './entities/curso-skill-prerequisito.entity';
import { Skill } from './entities/skill.entity';
import { SkillsController } from './skills.controller';
import { SkillsService } from './skills.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Skill, CursoSkillPrerequisito, CursoSkillGenera]),
  ],
  controllers: [SkillsController],
  providers: [SkillsService],
  exports: [SkillsService],
})
export class SkillsModule {}
