import { words } from '@/core/drinks/modules/preparation/helpers/sentence.helpers';
import { Form } from '@/core/drinks/modules/preparation/locale/types';
import { StrainKind } from '@/core/drinks/modules/preparation/types/technique.types';
import { Translations } from '@/core/drinks/types/translations';

export type ToServingInput = {
	kind: StrainKind;
	/** Writes the serving glass in the form the sentence needs ("into a coupe glass"); call it once. */
	glass: (form: Form) => string;
	overIce: boolean;
	/** The text is already about the glass, so the sentence does not name it ("strain the mixture over the ice"). */
	glassImplied: boolean;
	/** Everything in the mixing vessel, ice included, goes to the glass. */
	iceIncluded: boolean;
};

export type StrainSentences = {
	toServing(input: ToServingInput): string;
	/** `vesselTo` is the already written mixing vessel ("à coqueteleira"). */
	backToMixing(vesselTo: string): string;
};

export const strainSentences: Translations<StrainSentences> = {
	en: {
		toServing: ({ kind, glass, overIce, glassImplied, iceIncluded }) => {
			if (iceIncluded) {
				return words('Pour the entire contents, ice included,', glass('into'), overIce && 'over the ice');
			}
			const verb = {
				single: 'Strain the mixture',
				double: 'Double strain the mixture (strainer + fine-mesh strainer)',
				fine: 'Fine strain the mixture',
				none: 'Pour the mixture',
			}[kind];
			return words(verb, !glassImplied && glass('into'), overIce && 'over the ice');
		},
		backToMixing: (vesselTo) => `Strain out the ice and return the mixture ${vesselTo}`,
	},
	pt: {
		toServing: ({ kind, glass, overIce, glassImplied, iceIncluded }) => {
			if (iceIncluded) {
				return words('Despeje todo o conteúdo, com o gelo,', glass('in'), overIce && 'sobre o gelo');
			}
			const verb = {
				single: 'Coe a mistura',
				double: 'Faça uma dupla coagem da mistura (strainer + peneira)',
				fine: 'Coe a mistura com peneira fina',
				none: 'Despeje a mistura',
			}[kind];
			// "Coe a mistura para dentro de uma taça", but "Despeje a mistura em uma taça".
			const into = kind === 'none' ? 'in' : 'of';
			return words(
				verb,
				!glassImplied && kind !== 'none' && 'para dentro',
				!glassImplied && glass(into),
				overIce && 'sobre o gelo',
			);
		},
		backToMixing: (vesselTo) => `Coe para retirar o gelo e devolva a mistura ${vesselTo}`,
	},
};
