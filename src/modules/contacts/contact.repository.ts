import { Contact, CreateContactData, UpdateContactData } from './contact';

export interface ContactRepository {
  create(data: CreateContactData): Promise<Contact>;
  findAll(): Promise<Contact[]>;
  findById(id: number): Promise<Contact | null>;
  update(id: number, data: UpdateContactData): Promise<Contact | null>;
  delete(id: number): Promise<boolean>;
}
