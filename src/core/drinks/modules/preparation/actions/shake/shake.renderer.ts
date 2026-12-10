import { ActionDefinition } from '@/core/drinks/modules/preparation/actions/actionDefinition.types';
import { shakeSentences } from './shake.locale';

export const renderShake: ActionDefinition<'shake'>['clauses'] = (event, { language, locale }) => [
	{
		text: shakeSentences[language]({
			adverb: locale.adverbs[event.intensity],
			dry: event.dry,
			duration: locale.duration({ seconds: event.seconds }),
		}),
	},
];
