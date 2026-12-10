import { ActionDefinition } from '@/core/drinks/modules/preparation/actions/actionDefinition.types';
import { toSentence } from '@/core/drinks/modules/preparation/helpers/sentence.helpers';
import { writeItems } from '@/core/drinks/modules/preparation/renderer/writeItems';
import { addSentences } from './add.locale';

export const renderAdd: ActionDefinition<'add'>['render'] = (event, context) => {
	const { language, narrator } = context;
	// Only the first sentence names the vessel: the next ones are about the same one.
	const location = narrator.locate(event.vessel);
	return writeItems(event.items, context, 'definite').map((phrase, index) =>
		toSentence(addSentences[language](phrase), index === 0 ? location : undefined),
	);
};

/** Two adds to the same vessel in a row read better as one sentence. */
export const mergeAdd: NonNullable<ActionDefinition<'add'>['merge']> = (previous, next) =>
	previous.vessel === next.vessel ? { ...previous, items: [...previous.items, ...next.items] } : undefined;
