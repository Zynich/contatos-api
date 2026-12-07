import { isValidContactName, normalizeContactName } from '../../src/modules/contacts/contact-name';

describe('contact name', () => {
  describe('isValidContactName', () => {
    it.each([
      'João Silva',
      'Ana Maria Souza',
      'José Ávila',
      "Joana D'Arc",
      'Maria-Clara Souza',
      '  Carlos    Eduardo  ',
    ])('aceita "%s"', (name) => {
      expect(isValidContactName(name)).toBe(true);
    });

    it.each([
      ['', 'vazio'],
      ['   ', 'apenas espaços'],
      ['João', 'uma única palavra'],
      ['Jo Silva', 'primeira palavra com menos de 3 letras'],
      ['João da Silva', 'palavra do meio com menos de 3 letras'],
      ['João Si', 'última palavra com menos de 3 letras'],
      ['João Silva2', 'número na palavra'],
      ['João @Silva', 'caractere especial'],
      ["João D'A", 'palavra com apóstrofo mas menos de 3 letras'],
    ])('rejeita "%s" (%s)', (name) => {
      expect(isValidContactName(name)).toBe(false);
    });
  });

  describe('normalizeContactName', () => {
    it('remove espaços nas pontas e espaços duplicados entre palavras', () => {
      expect(normalizeContactName('  Carlos    Eduardo  ')).toBe('Carlos Eduardo');
    });
  });
});
