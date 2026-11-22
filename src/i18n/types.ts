import type es from './locales/es';

type DeepString<T> = { readonly [K in keyof T]: T[K] extends string ? string : DeepString<T[K]> };

/** Shape every locale must satisfy (keys from the Spanish source). */
export type Translation = DeepString<typeof es>;

export const languages = ['es', 'en'] as const;
export type Language = (typeof languages)[number];
export const defaultLanguage: Language = 'es';
