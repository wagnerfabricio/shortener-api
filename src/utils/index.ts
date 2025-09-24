import mongoos from 'mongoose';

/**
 * Custom Models
 */
import config from '@/config';

/**
 * Types
 */
import { GenLinkProps } from '@/types';
type GenPrevLinkProps = Omit<GenLinkProps, 'total'>;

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

/**
 * Generates the URL for the next page in a pageinated API response.
 * Returns null if there is no next page.
 */
export const generateNextLink = ({
  baseUrl,
  search,
  sortby,
  offset,
  limit,
  total,
}: GenLinkProps): string | null => {
  if (total <= limit + offset) return null;

  const origin =
    config.NODE_ENV === 'production'
      ? config.CLIENT_ORIGIN
      : 'http://localhost:3000';

  const url = new URL(`${origin}${baseUrl}`);
  const params = new URLSearchParams();

  if (search) params.set('search', search);
  if (sortby) params.set('sortby', sortby);
  params.set('offset', String(offset + limit));
  params.set('limit', String(limit));

  url.search = params.toString();

  return url.toString();
};

/**
 * Generates the URL for the previous page in a paginated API response
 */
export const generatePrevLink = ({
  baseUrl,
  search,
  sortby,
  offset,
  limit,
}: GenPrevLinkProps): string | null => {
  if (offset <= 0) return null;

  const origin =
    config.NODE_ENV === 'production'
      ? config.CLIENT_ORIGIN
      : 'http://localhost:3000';

  const url = new URL(`${origin}${baseUrl}`);
  const params = new URLSearchParams();

  if (search) params.set('search', search);
  if (sortby) params.set('sortby', sortby);
  params.set('offset', String(Math.max(offset - limit, 0)));
  params.set('limit', String(limit));

  url.search = params.toString();

  return url.toString();
};
