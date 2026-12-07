import request from 'supertest';
import { Express } from 'express';
import { createApp } from '../../src/app';
import { logger } from '../../src/shared/logger/logger';
import { InMemoryContactRepository } from '../helpers/in-memory-contact.repository';

const validContact = { nome: 'João Silva', telefone: '(11) 98765-4321' };

describe('Rotas /contatos', () => {
  let repository: InMemoryContactRepository;
  let app: Express;

  beforeEach(() => {
    repository = new InMemoryContactRepository();
    app = createApp({ contactRepository: repository });
  });

  const createContact = (body: object = validContact) => request(app).post('/contatos').send(body);

  describe('POST /contatos', () => {
    it('cria o contato e responde 201 somente com os campos públicos', async () => {
      const response = await createContact();

      expect(response.status).toBe(201);
      expect(response.body).toEqual({ id: 1, nome: 'João Silva', telefone: '11987654321' });
    });

    it.each([
      [{ nome: 'João', telefone: '11987654321' }, 'nome'],
      [{ nome: 'João da Silva', telefone: '11987654321' }, 'nome'],
      [{ nome: 123, telefone: '11987654321' }, 'nome'],
      [{ telefone: '11987654321' }, 'nome'],
      [{ nome: 'João Silva' }, 'telefone'],
      [{ nome: 'João Silva', telefone: '123' }, 'telefone'],
    ])('responde 400 para %p apontando o campo "%s"', async (body, field) => {
      const response = await createContact(body);

      expect(response.status).toBe(400);
      expect(response.body.mensagem).toBe('Dados inválidos.');
      expect(response.body.erros).toEqual(
        expect.arrayContaining([expect.objectContaining({ campo: field })]),
      );
    });

    it('responde 400 quando o JSON é malformado', async () => {
      const response = await request(app)
        .post('/contatos')
        .set('Content-Type', 'application/json')
        .send('{"nome": ');

      expect(response.status).toBe(400);
      expect(response.body.mensagem).toBe('O corpo da requisição contém um JSON inválido.');
    });

    it('responde 400 quando a requisição não tem corpo', async () => {
      const response = await request(app).post('/contatos');

      expect(response.status).toBe(400);
    });
  });

  describe('GET /contatos', () => {
    it('responde 200 com lista vazia quando não há contatos', async () => {
      const response = await request(app).get('/contatos');

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    it('responde 200 com todos os contatos cadastrados', async () => {
      await createContact();
      await createContact({ nome: 'Maria Souza', telefone: '1133334444' });

      const response = await request(app).get('/contatos');

      expect(response.status).toBe(200);
      expect(response.body).toEqual([
        { id: 1, nome: 'João Silva', telefone: '11987654321' },
        { id: 2, nome: 'Maria Souza', telefone: '1133334444' },
      ]);
    });
  });

  describe('PATCH /contatos/:id', () => {
    it('atualiza parcialmente e responde 200 com o contato atualizado', async () => {
      await createContact();

      const response = await request(app).patch('/contatos/1').send({ nome: 'João Pereira' });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ id: 1, nome: 'João Pereira', telefone: '11987654321' });
    });

    it('atualiza nome e telefone ao mesmo tempo', async () => {
      await createContact();

      const response = await request(app)
        .patch('/contatos/1')
        .send({ nome: 'Maria Souza', telefone: '1133334444' });

      expect(response.body).toEqual({ id: 1, nome: 'Maria Souza', telefone: '1133334444' });
    });

    it('responde 404 quando o contato não existe', async () => {
      const response = await request(app).patch('/contatos/999').send({ nome: 'João Pereira' });

      expect(response.status).toBe(404);
      expect(response.body.mensagem).toBe('Contato com id 999 não encontrado.');
    });

    it('responde 400 quando nenhum campo é informado', async () => {
      await createContact();

      const response = await request(app).patch('/contatos/1').send({});

      expect(response.status).toBe(400);
    });

    it('responde 400 quando o nome informado é inválido', async () => {
      await createContact();

      const response = await request(app).patch('/contatos/1').send({ nome: 'Jo' });

      expect(response.status).toBe(400);
    });

    it('responde 400 quando o id é inválido', async () => {
      const response = await request(app).patch('/contatos/abc').send({ nome: 'João Pereira' });

      expect(response.status).toBe(400);
      expect(response.body.erros).toEqual([
        { campo: 'id', mensagem: 'O id deve ser um número inteiro positivo.' },
      ]);
    });
  });

  describe('DELETE /contatos/:id', () => {
    it('remove o contato e responde 204 sem corpo', async () => {
      await createContact();

      const response = await request(app).delete('/contatos/1');

      expect(response.status).toBe(204);
      expect(response.text).toBe('');
      expect(await repository.findAll()).toEqual([]);
    });

    it('responde 404 quando o contato não existe', async () => {
      const response = await request(app).delete('/contatos/999');

      expect(response.status).toBe(404);
    });

    it('responde 400 quando o id é inválido', async () => {
      const response = await request(app).delete('/contatos/0');

      expect(response.status).toBe(400);
    });
  });

  describe('tratamento genérico', () => {
    it('responde 404 para rotas inexistentes', async () => {
      const response = await request(app).get('/nao-existe');

      expect(response.status).toBe(404);
      expect(response.body.mensagem).toBe('Rota não encontrada.');
    });

    it('responde 500 sem expor detalhes e registra o erro inesperado', async () => {
      const loggerSpy = jest.spyOn(logger, 'error').mockImplementation(() => undefined);
      jest.spyOn(repository, 'findAll').mockRejectedValue(new Error('conexão perdida'));

      const response = await request(app).get('/contatos');

      expect(response.status).toBe(500);
      expect(response.body).toEqual({ mensagem: 'Erro interno do servidor.' });
      expect(loggerSpy).toHaveBeenCalledTimes(1);
    });
  });
});
