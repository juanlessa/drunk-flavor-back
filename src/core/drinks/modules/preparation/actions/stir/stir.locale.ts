import { words } from '@/core/drinks/modules/preparation/helpers/sentence.helpers';
import { StirDirection } from '@/core/drinks/modules/preparation/types/technique.types';
import { Translations } from '@/core/drinks/types/translations';
export type StirSentence = (input: { adverb: string; direction: string; duration: string }) => string;
export const stirSentences: Translations<StirSentence> = {
	en: ({ adverb, direction, duration }) => words('Stir', adverb, direction, duration),
	pt: ({ adverb, direction, duration }) => words('Mexa', adverb, direction, duration),
};
export const stirDirections: Translations<Record<StirDirection, string>> = {
	en: { bottom_to_top: 'from bottom to top' },
	pt: { bottom_to_top: 'de baixo para cima' },
};
