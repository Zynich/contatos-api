import { Contact } from './contact';

export interface ContactResponse {
  id: number;
  nome: string;
  telefone: string;
}

export const toContactResponse = (contact: Contact): ContactResponse => ({
  id: contact.id,
  nome: contact.name,
  telefone: contact.phone,
});
