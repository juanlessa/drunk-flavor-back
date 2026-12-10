import { ActionDefinition } from '@/core/drinks/modules/preparation/actions/actionDefinition.types';
import { addIceSentences } from './addIce.locale';

export const renderAddIce: ActionDefinition<'add_ice'>['clauses'] = (event, { language, locale, narrator }) => {
	const location = narrator.locate(event.vessel);
	return [{ text: addIceSentences[language](locale.ice[event.kind]), ...(location && { location }) }];
};
