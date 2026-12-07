import { z } from 'zod';
import { CreateContactData, UpdateContactData } from './contact';
import { CONTACT_NAME_MAX_LENGTH, isValidContactName, normalizeContactName } from './contact-name';
import { isValidContactPhone, normalizeContactPhone } from './contact-phone';

const INVALID_BODY_MESSAGE = 'O corpo da requisição deve ser um objeto JSON.';
const INVALID_ID_MESSAGE = 'O id deve ser um número inteiro positivo.';

const nameSchema = z
  .string({
    required_error: 'O nome é obrigatório.',
    invalid_type_error: 'O nome deve ser um texto.',
  })
  .trim()
  .max(CONTACT_NAME_MAX_LENGTH, `O nome deve ter no máximo ${CONTACT_NAME_MAX_LENGTH} caracteres.`)
  .transform(normalizeContactName)
  .refine(isValidContactName, {
    message: 'O nome deve conter ao menos duas palavras, cada uma com pelo menos 3 letras.',
  });

const phoneSchema = z
  .string({
    required_error: 'O telefone é obrigatório.',
    invalid_type_error: 'O telefone deve ser um texto.',
  })
  .trim()
  .refine(isValidContactPhone, {
    message: 'O telefone deve conter DDD e número, com 10 ou 11 dígitos.',
  })
  .transform(normalizeContactPhone);

const bodyParams = {
  required_error: INVALID_BODY_MESSAGE,
  invalid_type_error: INVALID_BODY_MESSAGE,
};

export const createContactSchema = z
  .object({ nome: nameSchema, telefone: phoneSchema }, bodyParams)
  .transform(({ nome, telefone }): CreateContactData => ({ name: nome, phone: telefone }));

export const updateContactSchema = z
  .object({ nome: nameSchema.optional(), telefone: phoneSchema.optional() }, bodyParams)
  .refine((body) => body.nome !== undefined || body.telefone !== undefined, {
    message: 'Informe ao menos um campo para atualizar: nome ou telefone.',
  })
  .transform(({ nome, telefone }): UpdateContactData => ({ name: nome, phone: telefone }));

export const contactIdParamsSchema = z
  .object({
    id: z.string().regex(/^[1-9]\d*$/, INVALID_ID_MESSAGE),
  })
  .transform(({ id }) => Number(id));
