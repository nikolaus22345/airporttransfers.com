import en, { type UI } from './en';
import hr from './hr';
import de from './de';
import type { Lang } from './config';

export const ui: Record<Lang, UI> = { en, hr, de };
export type { UI };
export * from './config';
