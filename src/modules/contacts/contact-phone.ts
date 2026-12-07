const ALLOWED_CHARACTERS_PATTERN = /^[\d\s()-]+$/;
const MIN_DIGITS = 10;
const MAX_DIGITS = 11;

export const normalizeContactPhone = (phone: string): string => phone.replace(/\D/g, '');

export const isValidContactPhone = (phone: string): boolean => {
  if (!ALLOWED_CHARACTERS_PATTERN.test(phone)) {
    return false;
  }

  const digits = normalizeContactPhone(phone).length;

  return digits >= MIN_DIGITS && digits <= MAX_DIGITS;
};
