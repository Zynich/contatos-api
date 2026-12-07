import { createApp } from './app';
import { env } from './config/env';
import { createDatabasePool } from './database/connection';
import { MySqlContactRepository } from './modules/contacts/mysql-contact.repository';
import { logger } from './shared/logger/logger';

async function bootstrap(): Promise<void> {
  const pool = createDatabasePool(env);
  await pool.query('SELECT 1');

  const app = createApp({ contactRepository: new MySqlContactRepository(pool) });
  const server = app.listen(env.PORT);

  server.on('listening', () => logger.info(`API ouvindo na porta ${env.PORT}.`));
  server.on('error', (error) => {
    logger.error('Falha ao iniciar o servidor HTTP.', error);
    process.exitCode = 1;
    void pool.end();
  });

  const shutdown = (signal: NodeJS.Signals): void => {
    logger.info(`${signal} recebido. Encerrando a aplicação.`);
    server.close(() => {
      pool.end().finally(() => process.exit(0));
    });
  };

  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
}

bootstrap().catch((error: unknown) => {
  logger.error('Falha ao iniciar a aplicação.', error);
  process.exitCode = 1;
});
