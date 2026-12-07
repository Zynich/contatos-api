export const CONTACT_NAME_MAX_LENGTH = 120;

const MIN_WORDS = 2;
const MIN_LETTERS_PER_WORD = 3;
const WORD_PATTERN = /^[\p{L}'-]+$/u;
const LETTER_PATTERN = /\p{L}/gu;

const countLetters = (word: string): number => word.match(LETTER_PATTERN)?.length ?? 0;

const isValidWord = (word: string): boolean =>
  WORD_PATTERN.test(word) && countLetters(word) >= MIN_LETTERS_PER_WORD;

export const normalizeContactName = (name: string): string => name.trim().replace(/\s+/g, ' ');

export const isValidContactName = (name: string): boolean => {
  const words = normalizeContactName(name).split(' ');

  return words.length >= MIN_WORDS && words.every(isValidWord);
};
