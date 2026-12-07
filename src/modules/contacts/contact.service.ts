import { Contact, CreateContactData, UpdateContactData } from './contact';
import { ContactNotFoundError } from './contact.errors';
import { ContactRepository } from './contact.repository';

export class ContactService {
  constructor(private readonly repository: ContactRepository) {}

  create(data: CreateContactData): Promise<Contact> {
    return this.repository.create(data);
  }

  list(): Promise<Contact[]> {
    return this.repository.findAll();
  }

  async update(id: number, data: UpdateContactData): Promise<Contact> {
    const contact = await this.repository.update(id, data);

    if (!contact) {
      throw new ContactNotFoundError(id);
    }

    return contact;
  }

  async remove(id: number): Promise<void> {
    const wasDeleted = await this.repository.delete(id);

    if (!wasDeleted) {
      throw new ContactNotFoundError(id);
    }
  }
}
