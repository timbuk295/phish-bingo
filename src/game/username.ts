import { z } from 'zod';

export const username = z.string()
  .transform((value) => value.normalize('NFKC').replace(/\s+/g, ' ').trim())
  .pipe(z.string().min(2).max(20).regex(/^[\p{L}\p{N}][\p{L}\p{N} ._'’&!-]*$/u));
export const usernameKey = (name: string) => name.toLowerCase();
export const usernameHelp = 'Use 2 to 20 letters, numbers, spaces, or simple punctuation.';
