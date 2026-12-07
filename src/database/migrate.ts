import { env } from '../config/env';
import { logger } from '../shared/logger/logger';
import { createDatabasePool } from './connection';
import { schemaStatements } from './schema';

async function migrate(): Promise<void> {
  const pool = createDatabasePool(env);

  try {
    for (const statement of schemaStatements) {
      await pool.query(statement);
    }
    logger.info('Migrações executadas com sucesso.');
  } finally {
    await pool.end();
  }
}

migrate().catch((error: unknown) => {
  logger.error('Falha ao executar as migrações.', error);
  process.exitCode = 1;
});
