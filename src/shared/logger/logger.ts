export interface Logger {
  info(message: string): void;
  error(message: string, error?: unknown): void;
}

const timestamp = (): string => new Date().toISOString();

export const logger: Logger = {
  info(message) {
    console.info(`[${timestamp()}] INFO ${message}`);
  },
  error(message, error) {
    console.error(`[${timestamp()}] ERROR ${message}`, error ?? '');
  },
};
