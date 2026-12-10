import { ActionDefinition } from '@/core/drinks/modules/preparation/actions/actionDefinition.types';
import { writeItems } from '@/core/drinks/modules/preparation/renderer/writeItems';
import { addSentences } from './add.locale';

export const renderAdd: ActionDefinition<'add'>['clauses'] = (event, context) => {
	const { language, narrator } = context;
	const location = narrator.locate(event.vessel);
	// Only the first sentence names the vessel: the next ones are about the same one.
	return writeItems(event.items, context, 'definite').map((phrase, index) =>
		index === 0
			? { text: addSentences[language](phrase), ...(location && { location }) }
			: { text: addSentences[language](phrase), breaksSentence: true },
	);
};

/** Two adds to the same vessel in a row read better as one sentence. */
export const mergeAdd: NonNullable<ActionDefinition<'add'>['merge']> = (previous, next) =>
	previous.vessel === next.vessel ? { ...previous, items: [...previous.items, ...next.items] } : undefined;
