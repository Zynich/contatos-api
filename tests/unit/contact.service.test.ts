import { ContactNotFoundError } from '../../src/modules/contacts/contact.errors';
import { ContactService } from '../../src/modules/contacts/contact.service';
import { InMemoryContactRepository } from '../helpers/in-memory-contact.repository';

describe('ContactService', () => {
  let repository: InMemoryContactRepository;
  let service: ContactService;

  beforeEach(() => {
    repository = new InMemoryContactRepository();
    service = new ContactService(repository);
  });

  it('cria um contato e devolve o id gerado', async () => {
    const contact = await service.create({ name: 'João Silva', phone: '11987654321' });

    expect(contact).toEqual({ id: 1, name: 'João Silva', phone: '11987654321' });
  });

  it('lista os contatos cadastrados', async () => {
    await service.create({ name: 'João Silva', phone: '11987654321' });
    await service.create({ name: 'Maria Souza', phone: '1133334444' });

    const contacts = await service.list();

    expect(contacts).toHaveLength(2);
  });

  it('atualiza apenas os campos informados', async () => {
    const created = await service.create({ name: 'João Silva', phone: '11987654321' });

    const updated = await service.update(created.id, { name: 'João Pereira' });

    expect(updated).toEqual({ id: created.id, name: 'João Pereira', phone: '11987654321' });
  });

  it('lança ContactNotFoundError ao atualizar um contato inexistente', async () => {
    await expect(service.update(999, { name: 'João Pereira' })).rejects.toBeInstanceOf(
      ContactNotFoundError,
    );
  });

  it('remove um contato existente', async () => {
    const created = await service.create({ name: 'João Silva', phone: '11987654321' });

    await service.remove(created.id);

    expect(await service.list()).toEqual([]);
  });

  it('lança ContactNotFoundError ao remover um contato inexistente', async () => {
    await expect(service.remove(999)).rejects.toBeInstanceOf(ContactNotFoundError);
  });
});
