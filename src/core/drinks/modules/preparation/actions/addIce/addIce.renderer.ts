import { ActionDefinition } from '@/core/drinks/modules/preparation/actions/actionDefinition.types';
import { words } from '@/core/drinks/modules/preparation/helpers/sentence.helpers';
import { addIceSentences } from './addIce.locale';

export const renderAddIce: ActionDefinition<'add_ice'>['clauses'] = (event, { language, locale, narrator }) => {
	const location = narrator.locate(event.vessel);
	const ice = event.fresh ? locale.freshIce[event.kind] : locale.ice[event.kind];
	return [
		{ text: words(addIceSentences[language](ice), event.onTop && locale.onTop), ...(location && { location }) },
	];
};
