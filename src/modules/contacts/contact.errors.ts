import { NotFoundError } from '../../shared/errors/app-error';

export class ContactNotFoundError extends NotFoundError {
  constructor(id: number) {
    super(`Contato com id ${id} não encontrado.`);
  }
}
