import { Translations } from '@/core/drinks/types/translations';
/** `item` is the already written item ("half a fresh passion fruit"). */
export type PlaceSentence = (item: string) => string;
export const placeSentences: Translations<PlaceSentence> = {
	en: (item) => `Place ${item} on top`,
	pt: (item) => `Coloque ${item} por cima`,
};
