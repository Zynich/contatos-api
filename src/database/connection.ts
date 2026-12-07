import mysql, { Pool } from 'mysql2/promise';
import type { Env } from '../config/env';

type DatabaseConfig = Pick<
  Env,
  'DB_HOST' | 'DB_PORT' | 'DB_NAME' | 'DB_USER' | 'DB_PASSWORD' | 'DB_CONNECTION_LIMIT' | 'DB_ALLOW_PUBLIC_KEY_RETRIEVAL'
>;

export function createDatabasePool(config: DatabaseConfig): Pool {
  return mysql.createPool({
    host: config.DB_HOST,
    port: config.DB_PORT,
    database: config.DB_NAME,
    user: config.DB_USER,
    password: config.DB_PASSWORD,
    connectionLimit: config.DB_CONNECTION_LIMIT,
    waitForConnections: true,
    charset: 'utf8mb4',
    allowPublicKeyRetrieval: config.DB_ALLOW_PUBLIC_KEY_RETRIEVAL,
  });
}
