import { ActionDefinition } from '@/core/drinks/modules/preparation/actions/actionDefinition.types';
import { restSentences } from './rest.locale';
export const renderRest: ActionDefinition<'rest'>['clauses'] = (event, { language }) => [
	{ text: restSentences[language][event.purpose] },
];
