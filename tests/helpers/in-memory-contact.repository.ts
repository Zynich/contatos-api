import { Contact, CreateContactData, UpdateContactData } from '../../src/modules/contacts/contact';
import { ContactRepository } from '../../src/modules/contacts/contact.repository';

export class InMemoryContactRepository implements ContactRepository {
  private contacts: Contact[] = [];
  private nextId = 1;

  async create(data: CreateContactData): Promise<Contact> {
    const contact = { id: this.nextId++, ...data };
    this.contacts.push(contact);

    return { ...contact };
  }

  async findAll(): Promise<Contact[]> {
    return this.contacts.map((contact) => ({ ...contact }));
  }

  async findById(id: number): Promise<Contact | null> {
    const contact = this.contacts.find((item) => item.id === id);

    return contact ? { ...contact } : null;
  }

  async update(id: number, data: UpdateContactData): Promise<Contact | null> {
    const contact = this.contacts.find((item) => item.id === id);

    if (!contact) {
      return null;
    }

    contact.name = data.name ?? contact.name;
    contact.phone = data.phone ?? contact.phone;

    return { ...contact };
  }

  async delete(id: number): Promise<boolean> {
    const sizeBefore = this.contacts.length;
    this.contacts = this.contacts.filter((item) => item.id !== id);

    return this.contacts.length < sizeBefore;
  }
}
