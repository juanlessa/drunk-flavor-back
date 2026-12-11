import { GarnishStyles } from '@/core/drinks/modules/preparation/constants/technique.constants';
import { GarnishStyle } from '@/core/drinks/modules/preparation/types/technique.types';
import { Translations } from '@/core/drinks/types/translations';

/** The garnishes that read as "Garnish with ...", each one with where it goes (see `isGarnishWithStyle`). */
export type GarnishWithSentence = {
	/** `parts` is the already written list of garnishes, each followed by its placement. */
	sentence(parts: string): string;
	/** What follows the garnishes of a style ("on the rim"); empty when the style adds nothing. */
	placement(style?: GarnishStyle): string;
};

export const garnishWith: Translations<GarnishWithSentence> = {
	en: {
		sentence: (parts) => `Garnish with ${parts}`,
		placement: (style) =>
			style === GarnishStyles.skewer ? 'on a skewer' : style === GarnishStyles.rimPerch ? 'on the rim' : '',
	},
	pt: {
		sentence: (parts) => `Decore com ${parts}`,
		placement: (style) =>
			style === GarnishStyles.skewer ? 'em um espeto' : style === GarnishStyles.rimPerch ? 'na borda' : '',
	},
};

/** `items` is the already written list of garnishes ("um gomo de limão e um ramo de hortelã"). */
export type GarnishSentence = (input: { style?: GarnishStyle; items: string }) => string;

export const garnishSentences: Translations<GarnishSentence> = {
	en: ({ style, items }) => {
		switch (style) {
			case GarnishStyles.express:
				return `Express ${items} over the drink to release the oils, then use as garnish`;
			case GarnishStyles.expressAndDiscard:
				return `Express ${items} over the drink to release the oils, then discard`;
			case GarnishStyles.flame:
				return `Flame ${items} over the drink to release the oils, then use as garnish`;
			case GarnishStyles.flameAndDiscard:
				return `Flame ${items} over the drink to release the oils, then discard`;
			case GarnishStyles.float:
				return `Float ${items} on top`;
			case GarnishStyles.sprinkle:
				return `Sprinkle ${items} on top`;
			default:
				return garnishWith.en.sentence(items);
		}
	},
	pt: ({ style, items }) => {
		switch (style) {
			case GarnishStyles.express:
				return `Torça ${items} sobre a bebida para liberar os óleos e use para decorar`;
			case GarnishStyles.expressAndDiscard:
				return `Torça ${items} sobre a bebida para liberar os óleos e descarte`;
			case GarnishStyles.flame:
				return `Flambe ${items} sobre a bebida para liberar os óleos e use para decorar`;
			case GarnishStyles.flameAndDiscard:
				return `Flambe ${items} sobre a bebida para liberar os óleos e descarte`;
			case GarnishStyles.float:
				return `Coloque ${items} por cima`;
			case GarnishStyles.sprinkle:
				return `Polvilhe ${items} por cima`;
			default:
				return garnishWith.pt.sentence(items);
		}
	},
};
