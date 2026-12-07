import {
  contactIdParamsSchema,
  createContactSchema,
  updateContactSchema,
} from '../../src/modules/contacts/contact.schemas';

describe('contact schemas', () => {
  describe('createContactSchema', () => {
    it('converte o corpo da requisição para os dados do domínio já normalizados', () => {
      const result = createContactSchema.parse({
        nome: '  João   Silva ',
        telefone: '(11) 98765-4321',
      });

      expect(result).toEqual({ name: 'João Silva', phone: '11987654321' });
    });

    it('ignora campos que não fazem parte do contrato', () => {
      const result = createContactSchema.parse({
        nome: 'João Silva',
        telefone: '11987654321',
        id: 99,
      });

      expect(result).toEqual({ name: 'João Silva', phone: '11987654321' });
    });

    it('exige nome e telefone', () => {
      const result = createContactSchema.safeParse({});

      expect(result.success).toBe(false);
      expect(result.error?.issues.map((issue) => issue.path[0])).toEqual(['nome', 'telefone']);
    });

    it('rejeita nome acima do tamanho máximo', () => {
      const result = createContactSchema.safeParse({
        nome: `João ${'a'.repeat(120)}`,
        telefone: '11987654321',
      });

      expect(result.success).toBe(false);
    });

    it.each([null, 'texto', 10, []])('rejeita corpo que não é um objeto: %p', (body) => {
      expect(createContactSchema.safeParse(body).success).toBe(false);
    });
  });

  describe('updateContactSchema', () => {
    it('aceita atualização parcial', () => {
      expect(updateContactSchema.parse({ telefone: '1133334444' })).toEqual({
        name: undefined,
        phone: '1133334444',
      });
    });

    it('rejeita corpo sem nenhum campo atualizável', () => {
      expect(updateContactSchema.safeParse({}).success).toBe(false);
    });

    it('valida os campos informados', () => {
      expect(updateContactSchema.safeParse({ nome: 'Jo' }).success).toBe(false);
    });
  });

  describe('contactIdParamsSchema', () => {
    it('converte o id para número', () => {
      expect(contactIdParamsSchema.parse({ id: '42' })).toBe(42);
    });

    it.each(['0', '-1', '1.5', 'abc', '01', ''])('rejeita o id "%s"', (id) => {
      expect(contactIdParamsSchema.safeParse({ id }).success).toBe(false);
    });
  });
});
