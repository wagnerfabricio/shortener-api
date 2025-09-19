import mongoos from 'mongoose';

/**
 * Generate custom mongoose id
 */

export const generateMongooseId = () => {
  return new mongoos.Types.ObjectId();
};

/**
 * Generate backHalf
 */

export const generateBackHalf = (length: number = 5): string => {
  const char: string =
    '1234567890abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let backHalf: string = '';

  for (let i = 0; i < length; i++) {
    backHalf += char[Math.floor(Math.random() * char.length)];
  }

  return backHalf;
};
