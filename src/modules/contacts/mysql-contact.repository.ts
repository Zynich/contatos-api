import type { Pool, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { Contact, CreateContactData, UpdateContactData } from './contact';
import { ContactRepository } from './contact.repository';

interface ContactRow extends RowDataPacket {
  id: number;
  name: string;
  phone: string;
}

const toContact = (row: ContactRow): Contact => ({
  id: row.id,
  name: row.name,
  phone: row.phone,
});

export class MySqlContactRepository implements ContactRepository {
  constructor(private readonly pool: Pool) {}

  async create(data: CreateContactData): Promise<Contact> {
    const [result] = await this.pool.execute<ResultSetHeader>(
      'INSERT INTO contacts (name, phone) VALUES (?, ?)',
      [data.name, data.phone],
    );

    return { id: result.insertId, ...data };
  }

  async findAll(): Promise<Contact[]> {
    const [rows] = await this.pool.query<ContactRow[]>(
      'SELECT id, name, phone FROM contacts ORDER BY id',
    );

    return rows.map(toContact);
  }

  async findById(id: number): Promise<Contact | null> {
    const [rows] = await this.pool.execute<ContactRow[]>(
      'SELECT id, name, phone FROM contacts WHERE id = ?',
      [id],
    );
    const [row] = rows;

    return row ? toContact(row) : null;
  }

  async update(id: number, data: UpdateContactData): Promise<Contact | null> {
    await this.pool.execute<ResultSetHeader>(
      'UPDATE contacts SET name = COALESCE(?, name), phone = COALESCE(?, phone) WHERE id = ?',
      [data.name ?? null, data.phone ?? null, id],
    );

    return this.findById(id);
  }

  async delete(id: number): Promise<boolean> {
    const [result] = await this.pool.execute<ResultSetHeader>('DELETE FROM contacts WHERE id = ?', [
      id,
    ]);

    return result.affectedRows > 0;
  }
}
