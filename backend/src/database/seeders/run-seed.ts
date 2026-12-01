import 'dotenv/config';
import { AppDataSource } from '../data-source';
import { runSeeders } from './seed.service';

async function bootstrapSeed() {
  try {
    await AppDataSource.initialize();
    await runSeeders(AppDataSource);
    console.log('Seeders ejecutados correctamente sin duplicados.');
  } catch (error) {
    console.error('Error al ejecutar seeders:', error);
    process.exitCode = 1;
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
}

void bootstrapSeed();
