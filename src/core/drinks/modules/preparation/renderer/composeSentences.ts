import { capitalize, lowerFirst } from '@/core/drinks/modules/preparation/helpers/sentence.helpers';
import { PreparationLocale } from '@/core/drinks/modules/preparation/locale/types';
import { Clause } from './clause.types';

type OpenSentence = { location?: string; parts: string[] };

/**
 * Writes clauses as sentences. A clause follows the previous one in the same sentence ("Add X, then add Y"),
 * unless it names another place, asks for a sentence of its own, or is already a sentence.
 *
 * The location leads the sentence: "In a shaker, add vodka." / "Em uma coqueteleira, adicione a vodka."
 */
export const composeSentences = (clauses: Clause[], locale: PreparationLocale): string[] => {
	const sentences: string[] = [];
	let open: OpenSentence | undefined;

	const close = (): void => {
		if (!open) return;
		const [first = '', ...next] = open.parts;
		const body = [open.location ? lowerFirst(first) : first, ...next.map(lowerFirst)].join(locale.sequence);
		sentences.push(open.location ? `${capitalize(open.location)}, ${body}.` : `${body}.`);
		open = undefined;
	};

	for (const clause of clauses) {
		if (clause.standalone) {
			close();
			sentences.push(clause.text);
		} else if (open && !clause.breaksSentence && clause.location === undefined) {
			open.parts.push(clause.text);
		} else {
			close();
			open = { location: clause.location, parts: [clause.text] };
		}
	}
	close();
	return sentences;
};
