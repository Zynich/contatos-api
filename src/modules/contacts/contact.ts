export interface Contact {
  id: number;
  name: string;
  phone: string;
}

export type CreateContactData = Omit<Contact, 'id'>;

export type UpdateContactData = Partial<CreateContactData>;
