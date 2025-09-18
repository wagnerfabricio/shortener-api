import mongoos from 'mongoose';

/**
 * Generate custom mongoose id
 */

export const generateMongooseId = () => {
  return new mongoos.Types.ObjectId();
};
