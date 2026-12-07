import {
  isValidContactPhone,
  normalizeContactPhone,
} from '../../src/modules/contacts/contact-phone';

describe('contact phone', () => {
  describe('isValidContactPhone', () => {
    it.each(['11987654321', '1133334444', '(11) 98765-4321', '(11) 3333-4444', '11 98765 4321'])(
      'aceita "%s"',
      (phone) => {
        expect(isValidContactPhone(phone)).toBe(true);
      },
    );

    it.each([
      ['', 'vazio'],
      ['987654321', 'sem DDD'],
      ['119876543210', 'dígitos demais'],
      ['11 9876a-4321', 'com letras'],
      ['+55 11 98765-4321', 'com código do país'],
    ])('rejeita "%s" (%s)', (phone) => {
      expect(isValidContactPhone(phone)).toBe(false);
    });
  });

  describe('normalizeContactPhone', () => {
    it('mantém apenas os dígitos', () => {
      expect(normalizeContactPhone('(11) 98765-4321')).toBe('11987654321');
    });
  });
});
