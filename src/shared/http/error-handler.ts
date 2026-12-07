import { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../errors/app-error';
import { logger } from '../logger/logger';

interface BodyParserError {
  status: number;
  type: string;
}

const isBodyParserError = (error: unknown): error is BodyParserError =>
  typeof error === 'object' &&
  error !== null &&
  'type' in error &&
  'status' in error &&
  typeof error.status === 'number';

const toValidationErrors = (error: ZodError) =>
  error.issues.map((issue) => ({
    campo: issue.path.join('.') || undefined,
    mensagem: issue.message,
  }));

export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json({ mensagem: 'Rota não encontrada.' });
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    res.status(400).json({ mensagem: 'Dados inválidos.', erros: toValidationErrors(error) });
    return;
  }

  if (error instanceof AppError) {
    res.status(error.statusCode).json({ mensagem: error.message });
    return;
  }

  if (isBodyParserError(error)) {
    const mensagem =
      error.type === 'entity.parse.failed'
        ? 'O corpo da requisição contém um JSON inválido.'
        : 'Requisição inválida.';
    res.status(error.status).json({ mensagem });
    return;
  }

  logger.error('Erro inesperado ao processar a requisição.', error);
  res.status(500).json({ mensagem: 'Erro interno do servidor.' });
};
