import { FloatTechnique } from '@/core/drinks/modules/preparation/types/technique.types';
import { Translations } from '@/core/drinks/types/translations';
/**
 * `item` is the already written ingredient. `over` is where a drizzle goes ("over the crushed ice").
 */
export type FloatSentence = (input: { item: string; over: string }) => string;
export const floatSentences: Translations<Record<FloatTechnique, FloatSentence>> = {
	en: {
		layer: ({ item }) =>
			`Slowly pour ${item} down the inside wall of the glass or over the back of a bar spoon, so it sinks to the bottom and forms a layer`,
		drizzle: ({ item, over }) => `Drizzle ${item} ${over}`,
	},
	pt: {
		layer: ({ item }) =>
			`Despeje ${item} lentamente pelas laterais do copo ou pelo dorso da colher de bar, para que desça até o fundo e forme uma camada`,
		drizzle: ({ item, over }) => `Regue ${item} ${over}`,
	},
};
