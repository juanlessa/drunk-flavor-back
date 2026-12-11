import { ActionDefinition } from '@/core/drinks/modules/preparation/actions/actionDefinition.types';
import { stirDirections, stirSentences } from './stir.locale';

export const renderStir: ActionDefinition<'stir'>['clauses'] = (event, { language, locale, narrator }) => {
	const location = narrator.locate(event.vessel);
	return [
		{
			text: stirSentences[language]({
				adverb: locale.adverbs[event.intensity],
				direction: event.direction ? stirDirections[language][event.direction] : '',
				duration: locale.duration({ seconds: event.seconds, revolutions: event.revolutions }),
			}),
			...(location && { location }),
		},
	];
};
