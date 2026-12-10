import { ActionDefinition } from '@/core/drinks/modules/preparation/actions/actionDefinition.types';
import { muddleSentences } from './muddle.locale';

export const renderMuddle: ActionDefinition<'muddle'>['clauses'] = (event, { language, locale, narrator }) => {
	const location = narrator.locate(event.vessel);
	return [
		{
			text: muddleSentences[language]({ adverb: locale.muddleAdverbs[event.intensity] }),
			...(location && { location }),
		},
	];
};
